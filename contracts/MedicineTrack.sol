// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

contract MedicineTrack {
    address public owner;
    mapping(address => bool) public authorizedManufacturers;

    constructor() {
  owner = msg.sender;
  authorizedManufacturers[msg.sender] = true; // ✅ Auto-authorize deployer
}


    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyManufacturer() {
        require(authorizedManufacturers[msg.sender], "Not an authorized manufacturer");
        _;
    }

    struct Medicine {
        string batchId;
        string name;
        string manufacturer;
        string mfgDate;
        string expDate;
        address addedBy;
        bool exists;
    }

    struct MovementLog {
        string batchId;
        string location;
        uint timestamp;
    }

    mapping(string => Medicine) public medicines;
    mapping(string => MovementLog[]) public movementHistory;
    string[] private medicineKeys;

    function authorizeManufacturer(address _manufacturer) public onlyOwner {
        authorizedManufacturers[_manufacturer] = true;
    }

    function revokeManufacturer(address _manufacturer) public onlyOwner {
        authorizedManufacturers[_manufacturer] = false;
    }

    function addMedicine(
        string memory _batchId,
        string memory _name,
        string memory _manufacturer,
        string memory _mfgDate,
        string memory _expDate
    ) public onlyManufacturer {
        require(!medicines[_batchId].exists, "Medicine already exists");

        medicines[_batchId] = Medicine({
            batchId: _batchId,
            name: _name,
            manufacturer: _manufacturer,
            mfgDate: _mfgDate,
            expDate: _expDate,
            addedBy: msg.sender,
            exists: true
        });

        medicineKeys.push(_batchId);

        // Log initial movement at manufacturer
        movementHistory[_batchId].push(MovementLog({
            batchId: _batchId,
            location: _manufacturer,
            timestamp: block.timestamp
        }));
    }

    function getMedicine(string memory _batchId) public view returns (
        string memory, string memory, string memory, string memory, string memory, address, bool
    ) {
        Medicine memory m = medicines[_batchId];
        return (
            m.batchId,
            m.name,
            m.manufacturer,
            m.mfgDate,
            m.expDate,
            m.addedBy,
            m.exists
        );
    }

    function getAllMedicines() public view returns (Medicine[] memory) {
    uint count = 0;

    // First pass: count valid medicines
    for (uint i = 0; i < medicineKeys.length; i++) {
        if (medicines[medicineKeys[i]].exists) {
            count++;
        }
    }

    // Second pass: copy only valid medicines
    Medicine[] memory all = new Medicine[](count);
    uint index = 0;
    for (uint i = 0; i < medicineKeys.length; i++) {
        if (medicines[medicineKeys[i]].exists) {
            all[index] = medicines[medicineKeys[i]];
            index++;
        }
    }

    return all;
}



    function logMovement(string memory _batchId, string memory _location) public {
        require(medicines[_batchId].exists, "Medicine not found");
        movementHistory[_batchId].push(MovementLog({
            batchId: _batchId,
            location: _location,
            timestamp: block.timestamp
        }));
    }
    
function medicineExists(string memory batchId) public view returns (bool) {
    return bytes(medicines[batchId].name).length > 0;
}

    function getMovementHistory(string memory _batchId) public view returns (MovementLog[] memory) {
        return movementHistory[_batchId];
    }
}
