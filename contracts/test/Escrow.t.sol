// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/Escrow.sol";

contract EscrowTest is Test{
    Escrow escrow;

    address buyer = address(1);
    address seller = address(2);
    address random = address(3);

    function setUp() public{
        escrow = new Escrow();
        vm.deal(buyer,10 ether);
    }

    function testCreateTransaction() public{
        vm.prank(buyer);

        escrow.createTransaction{value:1 ether}(seller);

        (address b, address c, uint256 amount, Escrow.State state) = escrow.transactions(0);

        assertEq(b,buyer);
        assertEq(c, seller);
        assertEq(amount, 1 ether);
        assertEq(uint256(state),uint256(Escrow.State.AWAITING_DELIVERY));
    }

    function testPaymentFailWithoutEther() public{
        vm.prank(buyer);
        vm.expectRevert("send Eth");
        escrow.createTransaction(seller);
    }

    function testConfirmDelivery() public{
        vm.startPrank(buyer);

        escrow.createTransaction{value:1 ether}(seller);
        uint256 sellerBalanceBefore = seller.balance;

        escrow.confirmDelivery(0);
        vm.stopPrank();

        uint256 sellerBalanceAfter = seller.balance;

        assertEq(sellerBalanceAfter,sellerBalanceBefore+1 ether);
        (, , ,Escrow.State state) = escrow.transactions(0);
        assertEq(uint256(state),uint256(Escrow.State.COMPLETED));
    }

    function testOnlyBuyerCanConfirm() public{
        vm.prank(buyer);
        escrow.createTransaction{value:1 ether}(seller);

        vm.prank(random);
        vm.expectRevert("Only buyer can decide if delivery is confirmed");
        escrow.confirmDelivery(0);
    }

    function testRaiseDispute() public{
        vm.startPrank(buyer);
        escrow.createTransaction{value:1 ether}(seller);

        escrow.raiseDispute(0);

        vm.stopPrank();

        (, , , Escrow.State state) = escrow.transactions(0);
        assertEq(uint256(state),uint256(Escrow.State.DISPUTED));
    }

    function testOnlyBuyerCanRaiseDispute() public{
        vm.prank(buyer);
        escrow.createTransaction{value:1 ether}(seller);

        vm.prank(random);
        vm.expectRevert("Buyer can raise disputes");
        escrow.raiseDispute(0);
    }
}