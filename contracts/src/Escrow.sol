// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Escrow{

    enum State{AWAITING_PAYMENT , AWAITING_DELIVERY , COMPLETED , DISPUTED}

    struct Transaction{
        address buyer;
        address seller;
        uint256 amount;
        State state;
    }

    uint256 public transactionCount;
    mapping(uint256=>Transaction) public transactions;

    function createTransaction(address _seller) external payable{
        require(msg.value>0,"send Eth");
        transactions[transactionCount] = Transaction({
            buyer:msg.sender,
            seller:_seller,
            amount: msg.value,
            state : State.AWAITING_DELIVERY
        });
        transactionCount++;
    }

    function confirmDelivery(uint _transactionCount) external {
        Transaction storage txn = transactions[_transactionCount];

        require(msg.sender==txn.buyer,"Only buyer can decide if delivery is confirmed");
        require(txn.state==State.AWAITING_DELIVERY,"Invalid State");

        txn.state = State.COMPLETED;
        (bool success,) = txn.seller.call{value:txn.amount}("");
        require(success,"transaction failed");
    }

    function raiseDispute(uint _txid) external{
        Transaction storage txn = transactions[_txid];

        require(msg.sender==txn.buyer,"Buyer can raise disputes");

        txn.state=State.DISPUTED;
    }

}