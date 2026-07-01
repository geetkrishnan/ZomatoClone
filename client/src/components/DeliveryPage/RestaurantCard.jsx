import React from "react";
import { FaStar } from "react-icons/fa";
import {
  getTruncatedString,
  getTruncatedStringFromArray,
} from "../../utils/utils";
import { Link } from "react-router-dom";

const RestaurantCard = ({ data }) => {
  const {
    _id,
    coverImage,
    logo,
    name,
    rating,
    totalReviews,
    cuisines,
    deliveryTime,
    costForTwo,
    offer,
    isVeg,
    isOpen,
  } = data;

  const imageUrl = coverImage || logo || "https://b.zmtcdn.com/data/pictures/chains/1/171/abcd31b911a095eaca9c859d5ceb8215_o2_featured_v2.jpg";

  return (
    <Link
      to={`/explore/${_id}`}
      className="p-2 w-[350px] max-[500px]:w-full cursor-pointer rounded-2xl border border-transparent max-[500px]:shadow-lg hover:border-inherit hover:shadow-lg"
    >
      <div className="relative w-full h-64">
        <img
          src={imageUrl}
          alt=""
          className="rounded-2xl w-full h-full object-cover grayscale-0"
        />
        {offer && (
          <div className="absolute bottom-4 left-0 bg-blue-600 text-white px-3 py-1 text-sm font-bold rounded-r-md shadow-md">
            {offer}
          </div>
        )}
        {!isOpen && (
          <span className="absolute top-4 left-0 bg-red-500 text-white px-3 py-1 font-medium rounded-r-md shadow-md">
            Closed
          </span>
        )}
      </div>

      <section className="flex items-start justify-between mt-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">
              {getTruncatedString(name, 20)}
            </span>
            {isVeg && (
              <span className="border border-green-600 p-[2px] rounded-sm flex items-center justify-center h-4 w-4">
                <span className="bg-green-600 rounded-full h-2 w-2"></span>
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
           <div className="flex gap-1 items-center text-white bg-green-700 rounded-md px-1">
             <span className="text-sm">{rating || 0}</span>
             <FaStar className="text-[8px]" />
           </div>
           <span className="text-[10px] text-gray-500">{totalReviews || 0} reviews</span>
        </div>
      </section>

      <section className="flex items-center font-light justify-between text-gray-500 mt-1">
        <div>{getTruncatedStringFromArray(cuisines || [], 25)}</div>
        <span>₹{costForTwo} for two</span>
      </section>

      <p className="flex justify-end py-2 text-sm text-gray-600 font-medium">{deliveryTime} min</p>

    </Link>
  );
};

export default RestaurantCard;
