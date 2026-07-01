import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  getCartThunk,
  removeFromCart,
  updateCartItemThunk,
} from "../../store";
import veg from "../../assets/veg.svg";
import nonVeg from "../../assets/non-veg.svg";
import emptyCart from "../../assets/empty-cart.webp";
import { Spinner, useToast, Skeleton, SkeletonText, Box } from "@chakra-ui/react";
import { FaMinus, FaPlus, FaTrash, FaCaretRight } from "react-icons/fa";
import { useThunk } from "../../customHooks/useThunk";

const CartPage = () => {
  const [runGetCartThunk, _, fetchingCartLoader] = useThunk(getCartThunk);
  const [runUpdateThunk, __, updatingLoader] = useThunk(updateCartItemThunk);
  const [runRemoveThunk, ___, removingLoader] = useThunk(removeFromCart);
  
  const { cart, userId } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const toast = useToast();
  
  const isWorking = updatingLoader || removingLoader;

  useEffect(() => {
    if (userId) {
      runGetCartThunk();
    }
  }, [runGetCartThunk, userId]);

  const handleIncrement = (foodId, currentQty) => {
    runUpdateThunk({ foodId, quantity: currentQty + 1 });
  };

  const handleDecrement = (foodId, currentQty) => {
    if (currentQty === 1) {
      runRemoveThunk({ foodId });
    } else {
      runUpdateThunk({ foodId, quantity: currentQty - 1 });
    }
  };

  const handleRemove = (foodId) => {
    runRemoveThunk({ foodId });
  };

  const placeOrder = () => {
    if (!userId) {
      toast({ title: "Login Required", status: "error", duration: 3000 });
      return;
    }
    navigate('/explore/checkout');
  };

  if (fetchingCartLoader) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Skeleton height="40px" width="200px" mb="8" />
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-grow flex flex-col gap-4">
            <Skeleton height="120px" borderRadius="xl" />
            <Skeleton height="120px" borderRadius="xl" />
          </div>
          <div className="w-full md:w-1/3">
            <Skeleton height="250px" borderRadius="xl" />
          </div>
        </div>
      </main>
    );
  }

  if (!cart?.items?.length) {
    return (
      <main className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <h2 className="text-3xl md:text-4xl font-semibold text-gray-800 mb-6">Your Cart is Empty</h2>
        <img src={emptyCart} alt="Empty Cart" className="w-64 md:w-80 mb-8 opacity-90" />
        <Link
          to="/explore/order/delivery"
          className="bg-red-500 text-white font-medium text-lg px-8 py-3 rounded-full hover:bg-red-600 transition-colors shadow-md hover:shadow-lg"
        >
          Explore Restaurants
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Secure Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Cart Items List */}
          <section className="flex-grow flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">
                Items ({cart.totalItems})
              </h2>
              
              <div className="flex flex-col gap-6">
                {cart.items.map((item) => (
                  <div key={item._id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between pb-6 border-b border-gray-50 last:border-0 last:pb-0">
                    
                    <div className="flex gap-4 flex-grow w-full">
                      <div className="relative w-24 h-24 sm:w-20 sm:h-20 flex-shrink-0 rounded-xl overflow-hidden shadow-sm">
                        <img
                          src={item.image || "https://b.zmtcdn.com/data/dish_images/ccb7dc2ba2b054419f805da7f05704471634886169.png"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1 right-1 bg-white rounded-sm p-[2px]">
                           <span className={`border ${item.isVeg ? 'border-green-600' : 'border-red-600'} p-[1px] rounded-sm flex items-center justify-center h-3 w-3`}>
                             <span className={`${item.isVeg ? 'bg-green-600' : 'bg-red-600'} rounded-full h-1.5 w-1.5`}></span>
                           </span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col justify-center">
                        <h3 className="font-semibold text-lg text-gray-800 leading-tight mb-1">{item.name}</h3>
                        <p className="text-gray-500 font-medium">₹{item.price}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between w-full sm:w-auto mt-2 sm:mt-0 gap-6">
                      <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200">
                        <button
                          onClick={() => handleDecrement(item._id, item.quantity)}
                          disabled={isWorking}
                          className="p-2 text-gray-600 hover:text-red-500 transition-colors disabled:opacity-50"
                        >
                          <FaMinus className="text-xs" />
                        </button>
                        <span className="w-8 text-center font-semibold text-gray-800">{item.quantity}</span>
                        <button
                          onClick={() => handleIncrement(item._id, item.quantity)}
                          disabled={isWorking}
                          className="p-2 text-gray-600 hover:text-green-500 transition-colors disabled:opacity-50"
                        >
                          <FaPlus className="text-xs" />
                        </button>
                      </div>
                      
                      <div className="text-right flex flex-col items-end gap-2">
                        <span className="font-bold text-gray-800">₹{item.price * item.quantity}</span>
                        <button 
                          onClick={() => handleRemove(item._id)}
                          disabled={isWorking}
                          className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                          title="Remove item"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Bill Summary */}
          <section className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Bill Details</h2>
              
              <div className="flex flex-col gap-3 text-gray-600 mb-6">
                <div className="flex justify-between">
                  <span>Item Total</span>
                  <span className="font-medium text-gray-800">₹{cart.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-medium text-gray-800">₹{cart.deliveryFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (5%)</span>
                  <span className="font-medium text-gray-800">₹{cart.taxes}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-₹{cart.discount}</span>
                  </div>
                )}
                
                <div className="h-[1px] bg-gray-200 my-2"></div>
                
                <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                  <span>To Pay</span>
                  <span>₹{cart.grandTotal}</span>
                </div>
              </div>

              <button
                onClick={placeOrder}
                disabled={isWorking}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold text-lg py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 disabled:opacity-70"
              >
                {isWorking ? <Spinner size="sm" /> : <span>Place Order</span>}
                {!isWorking && <FaCaretRight />}
              </button>
            </div>
          </section>
          
        </div>
      </div>
    </main>
  );
};

export default CartPage;
