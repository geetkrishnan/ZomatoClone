import React, { useMemo } from "react";
import { FaStar, FaCartPlus, FaMinus, FaPlus } from "react-icons/fa";
import { TruncateText } from "../../utils/utils";
import { useSelector, useDispatch } from "react-redux";
import { useToast } from "@chakra-ui/react";
import { addToCartThunk, updateCartItemThunk, removeFromCart } from "../../store";
import { useThunk } from "../../customHooks/useThunk";

const FoodCard = ({ food }) => {
  const { userId, cart } = useSelector((state) => state.user);
  const toast = useToast();

  const [runAddToCartThunk, _, addingLoader] = useThunk(addToCartThunk);
  const [runUpdateThunk, __, updatingLoader] = useThunk(updateCartItemThunk);
  const [runRemoveThunk, ___, removingLoader] = useThunk(removeFromCart);

  const isWorking = addingLoader || updatingLoader || removingLoader;

  const {
    _id,
    image,
    name,
    rating,
    price,
    isVeg,
    description,
    isBestseller,
    preparationTime,
  } = food;

  const cartItem = useMemo(() => cart?.items?.find((item) => item._id === _id), [cart, _id]);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = () => {
    if (!userId) {
      toast({
        title: "Login Required",
        description: "You must be logged in to add items to cart",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    runAddToCartThunk({ foodId: _id, quantity: 1 })
      .then(() => {
        toast({
          title: "Added to cart",
          status: "success",
          duration: 2000,
          isClosable: true,
        });
      })
      .catch((err) => {
        toast({
          title: "Error",
          description: err.message || "Failed to add to cart. You may need to clear your cart if ordering from a different restaurant.",
          status: "error",
          duration: 4000,
          isClosable: true,
        });
      });
  };

  const incrementQuantity = () => {
    runUpdateThunk({ foodId: _id, quantity: quantity + 1 });
  };

  const decrementQuantity = () => {
    if (quantity === 1) {
      runRemoveThunk({ foodId: _id });
    } else {
      runUpdateThunk({ foodId: _id, quantity: quantity - 1 });
    }
  };

  return (
    <main className="flex gap-4 p-4 border rounded-xl hover:shadow-md transition-shadow bg-white">
      <div className="flex-grow relative w-40 h-40 max-[500px]:w-32 max-[500px]:h-32 rounded-lg overflow-hidden flex-shrink-0">
        <img 
          src={image || "https://b.zmtcdn.com/data/dish_images/ccb7dc2ba2b054419f805da7f05704471634886169.png"} 
          alt={name} 
          className="w-full h-full object-cover" 
          loading="lazy"
        />
        {isBestseller && (
          <span className="absolute bottom-0 left-0 bg-yellow-500 text-white text-[10px] font-bold px-2 py-1 w-full text-center">
            BESTSELLER
          </span>
        )}
      </div>

      <div className="flex flex-col justify-between items-start gap-1 w-full">
        <div className="flex justify-between w-full items-start">
          <div className="flex items-center gap-2">
            {isVeg !== undefined && (
              <span className={`border ${isVeg ? 'border-green-600' : 'border-red-600'} p-[2px] rounded-sm flex items-center justify-center h-4 w-4`}>
                <span className={`${isVeg ? 'bg-green-600' : 'bg-red-600'} rounded-full h-2 w-2`}></span>
              </span>
            )}
            <span className="text-lg max-[500px]:text-base font-semibold text-gray-800">
              {name}
            </span>
          </div>
        </div>

        <div className="flex gap-4 max-[500px]:text-sm text-gray-600 items-center mt-1">
          {rating ? (
            <div className="flex gap-1 items-center text-yellow-500 font-medium">
              <FaStar className="text-sm" />
              <span>{rating}</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400">No rating</span>
          )}
          {preparationTime && (
             <span className="text-xs font-light text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
               {preparationTime} mins
             </span>
          )}
        </div>

        <span className="font-semibold text-lg text-gray-800">₹ {price}</span>

        <p className="text-sm max-[500px]:text-xs text-gray-500 flex-grow mt-1">
          {TruncateText({ text: description || "" })}
        </p>

        <div className="mt-3 flex items-center">
          {quantity > 0 ? (
            <div className="flex items-center bg-green-50 rounded-lg border border-green-500 overflow-hidden shadow-sm">
              <button 
                onClick={decrementQuantity} 
                disabled={isWorking}
                className={`px-3 py-2 text-green-600 transition-colors ${isWorking ? 'opacity-50' : 'hover:bg-green-100'}`}
              >
                <FaMinus className="text-xs" />
              </button>
              <span className="px-3 font-semibold text-green-700 min-w-[30px] text-center">
                {isWorking ? "..." : quantity}
              </span>
              <button 
                onClick={incrementQuantity} 
                disabled={isWorking}
                className={`px-3 py-2 text-green-600 transition-colors ${isWorking ? 'opacity-50' : 'hover:bg-green-100'}`}
              >
                <FaPlus className="text-xs" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={isWorking}
              className={`flex items-center gap-2 text-red-500 border border-red-200 font-semibold px-6 py-2 rounded-lg transition-colors shadow-sm ${isWorking ? 'opacity-50' : 'hover:bg-red-50'}`}
            >
              <span>{isWorking ? "Adding..." : "Add"}</span>
              {!isWorking && <FaPlus className="text-xs" />}
            </button>
          )}
        </div>
      </div>
    </main>
  );
};

export default React.memo(FoodCard);
