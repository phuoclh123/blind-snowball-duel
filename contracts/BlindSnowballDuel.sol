// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, ebool, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Blind Snowball Duel
/// @notice A simultaneous secret-move duel. Each round the player secretly
///         chooses a lane to stand in and a lane to throw at. The rival's two
///         lanes are generated as encrypted randomness inside the same
///         transaction, so neither side can react to the other's move.
///         Only the packed outcome (miss / graze / hit for each side) is made
///         publicly decryptable; lanes themselves are never revealed.
/// @dev Outcome codes: 0 = miss, 1 = graze (adjacent lane, 1 point),
///      2 = hit (same lane, 2 points). Packed outcome = playerCode * 3 + aiCode.
///      First to 5 points with a lead wins; tied at/above 5 plays on.
contract BlindSnowballDuel is ZamaEthereumConfig {
    uint8 public constant LANES = 4;
    uint8 public constant WINNING_SCORE = 5;

    enum Phase {
        Idle,
        AwaitingMove,
        AwaitingReveal,
        Finished
    }

    struct MatchState {
        Phase phase;
        uint8 playerScore;
        uint8 aiScore;
        uint16 round;
        euint8 pendingOutcome;
        bool playerWon;
    }

    mapping(address => MatchState) private _matches;

    event MatchStarted(address indexed player);
    event RoundCommitted(address indexed player, uint16 round, bytes32 outcomeHandle);
    event RoundRevealed(
        address indexed player,
        uint16 round,
        uint8 playerCode,
        uint8 aiCode,
        uint8 playerScore,
        uint8 aiScore
    );
    event MatchFinished(address indexed player, bool playerWon, uint8 playerScore, uint8 aiScore);

    error MatchNotAwaitingMove();
    error MatchNotAwaitingReveal();
    error InvalidOutcome();

    /// @notice Start (or restart) a match for the caller.
    function startMatch() external {
        MatchState storage m = _matches[msg.sender];
        m.phase = Phase.AwaitingMove;
        m.playerScore = 0;
        m.aiScore = 0;
        m.round = 0;
        m.playerWon = false;
        emit MatchStarted(msg.sender);
    }

    /// @notice Commit one simultaneous round.
    /// @param encDodgeLane Encrypted lane (0-3) the player stands in.
    /// @param encThrowLane Encrypted lane (0-3) the player throws at.
    /// @param inputProof Input proof binding both ciphertexts to caller+contract.
    /// @dev Out-of-range lanes are folded modulo LANES on encrypted data, so a
    ///      malformed client can never stall or break the match. The rival
    ///      lanes come from FHE encrypted randomness generated in this same
    ///      transaction: there is no house server that knows them.
    function playRound(
        externalEuint8 encDodgeLane,
        externalEuint8 encThrowLane,
        bytes calldata inputProof
    ) external {
        MatchState storage m = _matches[msg.sender];
        if (m.phase != Phase.AwaitingMove) revert MatchNotAwaitingMove();

        euint8 dodgeLane = FHE.rem(FHE.fromExternal(encDodgeLane, inputProof), LANES);
        euint8 throwLane = FHE.rem(FHE.fromExternal(encThrowLane, inputProof), LANES);

        euint8 aiDodgeLane = FHE.randEuint8(LANES);
        euint8 aiThrowLane = FHE.randEuint8(LANES);

        euint8 playerCode = _outcomeCode(throwLane, aiDodgeLane);
        euint8 aiCode = _outcomeCode(aiThrowLane, dodgeLane);

        euint8 packed = FHE.add(FHE.mul(playerCode, uint8(3)), aiCode);
        FHE.allowThis(packed);
        FHE.makePubliclyDecryptable(packed);

        m.pendingOutcome = packed;
        m.round += 1;
        m.phase = Phase.AwaitingReveal;

        emit RoundCommitted(msg.sender, m.round, euint8.unwrap(packed));
    }

    /// @notice Finalize the pending round with the KMS-signed public
    ///         decryption of the packed outcome. Callable by anyone holding
    ///         the valid proof, so a match can never be held hostage.
    function finalizeRound(bytes calldata abiEncodedCleartexts, bytes calldata decryptionProof) external {
        MatchState storage m = _matches[msg.sender];
        if (m.phase != Phase.AwaitingReveal) revert MatchNotAwaitingReveal();

        bytes32[] memory handles = new bytes32[](1);
        handles[0] = euint8.unwrap(m.pendingOutcome);
        FHE.checkSignatures(handles, abiEncodedCleartexts, decryptionProof);

        uint8 packed = abi.decode(abiEncodedCleartexts, (uint8));
        if (packed > 8) revert InvalidOutcome();
        uint8 playerCode = packed / 3;
        uint8 aiCode = packed % 3;

        m.playerScore += playerCode;
        m.aiScore += aiCode;

        emit RoundRevealed(msg.sender, m.round, playerCode, aiCode, m.playerScore, m.aiScore);

        bool decided = (m.playerScore >= WINNING_SCORE || m.aiScore >= WINNING_SCORE) &&
            m.playerScore != m.aiScore;
        if (decided) {
            m.phase = Phase.Finished;
            m.playerWon = m.playerScore > m.aiScore;
            emit MatchFinished(msg.sender, m.playerWon, m.playerScore, m.aiScore);
        } else {
            m.phase = Phase.AwaitingMove;
        }
    }

    /// @notice Public match state. Contains no lane information, ever.
    function getMatch(address player)
        external
        view
        returns (Phase phase, uint8 playerScore, uint8 aiScore, uint16 round, bool playerWon)
    {
        MatchState storage m = _matches[player];
        return (m.phase, m.playerScore, m.aiScore, m.round, m.playerWon);
    }

    /// @notice Handle of the packed outcome awaiting public decryption.
    function pendingOutcomeHandle(address player) external view returns (bytes32) {
        return euint8.unwrap(_matches[player].pendingOutcome);
    }

    /// @dev 2 if same lane, 1 if adjacent, else 0 — computed entirely on
    ///      encrypted lanes. Lane+1 of lane 3 is 4, which matches nothing,
    ///      so edges need no special casing and leak nothing.
    function _outcomeCode(euint8 throwLane, euint8 targetLane) private returns (euint8) {
        ebool hit = FHE.eq(throwLane, targetLane);
        ebool graze = FHE.or(
            FHE.eq(FHE.add(throwLane, uint8(1)), targetLane),
            FHE.eq(throwLane, FHE.add(targetLane, uint8(1)))
        );
        return FHE.select(hit, FHE.asEuint8(2), FHE.select(graze, FHE.asEuint8(1), FHE.asEuint8(0)));
    }
}
