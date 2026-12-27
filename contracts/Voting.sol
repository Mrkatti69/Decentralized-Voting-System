pragma solidity ^0.5.15;

contract Voting {
    struct Candidate {
        uint id;
        string name;
        string party;
        uint voteCount;
        bool isDeleted;
    }

    mapping (uint => Candidate) public candidates;
    mapping (address => bool) public voters;

    uint public countCandidates;
    uint256 public votingEnd;
    uint256 public votingStart;

    function addCandidate(string memory name, string memory party) public returns(uint) {
        countCandidates++;
        candidates[countCandidates] = Candidate(countCandidates, name, party, 0, false);
        return countCandidates;
    }

    function deleteCandidate(uint _candidateId) public {
        require(_candidateId > 0 && _candidateId <= countCandidates, "Invalid candidate ID");
        candidates[_candidateId].isDeleted = true;
    }

    function vote(uint candidateID) public {
        require((votingStart <= now) && (votingEnd > now), "Voting is not active");
        require(candidateID > 0 && candidateID <= countCandidates, "Invalid candidate");
        require(!candidates[candidateID].isDeleted, "Candidate was removed");
        require(!voters[msg.sender], "You have already voted");

        voters[msg.sender] = true;
        candidates[candidateID].voteCount++;
    }

    function checkVote() public view returns(bool) {
        return voters[msg.sender];
    }

    function getCountCandidates() public view returns(uint) {
        return countCandidates;
    }

    function getCandidate(uint _candidateID) public view returns (uint, string memory, string memory, uint, bool) {
        Candidate memory c = candidates[_candidateID];
        return (c.id, c.name, c.party, c.voteCount, c.isDeleted);
    }

    function setDates(uint256 _startDate, uint256 _endDate) public {
        require((votingEnd == 0) && (votingStart == 0) && (_startDate + 1000000 > now) && (_endDate > _startDate));
        votingEnd = _endDate;
        votingStart = _startDate;
    }

    function getDates() public view returns (uint256, uint256) {
        return (votingStart, votingEnd);
    }
}
