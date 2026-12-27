const Web3 = require('web3');
const contract = require('@truffle/contract');

const votingArtifacts = require('../../build/contracts/Voting.json');
var VotingContract = contract(votingArtifacts)

window.App = {
  eventStart: function() { 
    window.ethereum.request({ method: 'eth_requestAccounts' }).then(function(accounts) {
      VotingContract.setProvider(window.ethereum)
      VotingContract.defaults({from: accounts[0], gas: 6654755})

      App.account = accounts[0];
      $("#accountAddress").html("Your Account: " + accounts[0])
      VotingContract.deployed().then(function(instance){
       instance.getCountCandidates().then(function(countCandidates){

              $(document).ready(function(){
                $('#addCandidate').click(function() {
                    var nameCandidate = $('#name').val();
                    var partyCandidate = $('#party').val();
                    instance.addCandidate(nameCandidate,partyCandidate).then(function(result){
                      window.location.reload();
                    })
                });   

                $('#addDate').click(function(){             
                    var startDate = Date.parse(document.getElementById("startDate").value)/1000;
                    var endDate =  Date.parse(document.getElementById("endDate").value)/1000;
                    instance.setDates(startDate,endDate).then(function(rslt){ 
                      console.log("Dates set");
                      window.location.reload();
                    });
                });     

                instance.getDates().then(function(result){
                  var startDate = new Date(result[0]*1000);
                  var endDate = new Date(result[1]*1000);
                  $("#dates").text( startDate.toDateString() + " - " + endDate.toDateString());
                }).catch(function(err){ 
                  console.error("ERROR! " + err.message)
                });           
            });
               
            for (var i = 0; i < countCandidates; i++ ){
              instance.getCandidate(i+1).then(function(data){
                var id = data[0];
                var name = data[1];
                var party = data[2];
                var voteCount = data[3];
                var isDeleted = data[4];

                if (!isDeleted) {
                  var viewCandidates = `<tr><td> <input class="form-check-input" type="radio" name="candidate" value="${id}" id=${id}> ` + name + "</td><td>" + party + "</td><td>" + voteCount + "</td></tr>";
                  $("#boxCandidate").append(viewCandidates);

                  var adminRow = `<tr><td>${id}</td><td>${name}</td><td>${party}</td><td>${voteCount}</td><td><button class="btn" style="background:#dc2626; padding:6px 12px; width:auto; font-size:0.85rem;" onclick="App.removeCandidate(${id})">Delete</button></td></tr>`;
                  $("#adminCandidateList").append(adminRow);
                }
              })
          }
          
          window.countCandidates = countCandidates 
        });

        instance.checkVote().then(function (voted) {
            if(!voted) {
              $("#voteButton").attr("disabled", false);
            }
        });

      }).catch(function(err){ 
        console.error("ERROR! " + err.message)
      })
    })
  },

  removeCandidate: function(candidateID) {
    VotingContract.deployed().then(function(instance){
      instance.deleteCandidate(parseInt(candidateID)).then(function(){
        window.location.reload();
      })
    }).catch(function(err){
      console.error("ERROR! " + err.message);
    });
  },

  vote: function() {    
    var candidateID = $("input[name='candidate']:checked").val();
    if (!candidateID) {
      $("#msg").html("<p>Please vote for a candidate.</p>")
      return
    }
    VotingContract.deployed().then(function(instance){
      instance.vote(parseInt(candidateID)).then(function(result){
        $("#voteButton").attr("disabled", true);
        $("#msg").html("<p>Voted</p>");
        window.location.reload(1);
      })
    }).catch(function(err){ 
      console.error("ERROR! " + err.message)
    })
  }
}

window.addEventListener("load", function() {
  if (typeof web3 !== "undefined") {
    window.eth = new Web3(window.ethereum)
  } else {
    window.eth = new Web3(new Web3.providers.HttpProvider("http://127.0.0.1:7545"))
  }
  window.App.eventStart()
})
