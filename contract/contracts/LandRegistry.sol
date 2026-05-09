// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract LandRegistry {

    address public admin;
    uint public landCount;

    constructor() {
        admin = msg.sender;
    }

    struct Land {
        uint id;
        string ownerName;
        string location;
        string surveyNo;
        uint area;
        uint price;
        address owner;
        bool verified;
        bool revoked;
    }

    mapping(uint => Land) public lands;

    /* ================= EVENTS ================= */

    event LandRegistered(uint landId, address owner);
    event LandVerified(uint landId);
    event LandRevoked(uint landId);
    event LandTransferred(
        uint landId,
        address oldOwner,
        address newOwner,
        string newOwnerName,
        string reason,
        uint amount,
        uint timestamp
    );

    /* ================= MODIFIERS ================= */

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyOwner(uint id) {
        require(msg.sender == lands[id].owner, "Not owner");
        _;
    }

    /* ================= CORE FUNCTIONS ================= */

    function registerLand(
        string memory ownerName,
        string memory location,
        string memory surveyNo,
        uint area,
        uint price
    ) public {
        landCount++;

        lands[landCount] = Land(
            landCount,
            ownerName,
            location,
            surveyNo,
            area,
            price,
            msg.sender,
            false,
            false
        );

        emit LandRegistered(landCount, msg.sender);
    }

    function verifyLand(uint id) public onlyAdmin {
        require(id > 0 && id <= landCount, "Invalid land");
        lands[id].verified = true;
        emit LandVerified(id);
    }

    function revokeLand(uint id) public onlyAdmin {
        require(id > 0 && id <= landCount, "Invalid land");
        lands[id].revoked = true;
        emit LandRevoked(id);
    }

    function transferLand(
        uint id,
        address newOwner,
        string memory newOwnerName,
        string memory reason,
        uint amount
    ) public onlyOwner(id) {
        require(lands[id].verified, "Not verified");
        require(!lands[id].revoked, "Land revoked");
        require(newOwner != address(0), "Invalid address");

        address oldOwner = lands[id].owner;
        lands[id].owner = newOwner;
        lands[id].ownerName = newOwnerName;

        emit LandTransferred(
            id,
            oldOwner,
            newOwner,
            newOwnerName,
            reason,
            amount,
            block.timestamp
        );
    }

    function getLand(uint id) public view returns (Land memory) {
        return lands[id];
    }
}
