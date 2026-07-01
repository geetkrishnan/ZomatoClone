import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useThunk } from "../../../customHooks/useThunk";
import { fetchAllDelivery } from "../../../store/thunks/fetchAllDelivery";
import RestaurantCard from "../../../components/DeliveryPage/RestaurantCard";
import { Box, Skeleton, SkeletonText } from "@chakra-ui/react";
import { resetPage, incrementPage } from "../../../store/slices/deliverySlice";

const LoadingSkeleton = () => (
  <div className="w-[340px] p-4 flex flex-col gap-4 border rounded-xl shadow-sm bg-white max-[500px]:w-full">
    <Skeleton height="200px" borderRadius="lg" />
    <Box padding="2" bg="white">
      <SkeletonText mt="4" noOfLines={3} spacing="4" skeletonHeight="3" />
    </Box>
  </div>
);

const DeliveryData = () => {
  const dispatch = useDispatch();
  const location = useSelector((state) => state.location);
  const { allDeliveryRestaurants, isLoading, error, page, hasMore } = useSelector(
    (state) => state.delivery
  );
  
  const filters = useSelector((state) => state.filters);
  const { cuisineSelected, rating, cost, sortBy } = filters;

  const [runFetchAllDeliveryThunk, _, thunkIsLoading, fetchError] = useThunk(fetchAllDelivery);

  const fetchRestaurants = (isLoadMore = false) => {
    const params = { limit: 12 };
    if (cuisineSelected?.length) params.cuisine = cuisineSelected.join(',');
    
    if (rating === "Ratings < 4") params.maxRating = 3.9;
    if (rating === "Ratings: 4+") params.minRating = 4;
    
    if (cost === "Cost: ₹100-200") { params.minCost = 100; params.maxCost = 200; }
    if (cost === "Cost: ₹200-300") { params.minCost = 200; params.maxCost = 300; }
    if (cost === "Cost: ₹300-400") { params.minCost = 300; params.maxCost = 400; }
    if (cost === "Cost: ₹400+") { params.minCost = 400; }
    
    if (sortBy === "Rating: High to Low") params.sortBy = "rating";
    if (sortBy === "Delivery Time") params.sortBy = "deliveryTime";
    if (sortBy === "Cost: Low to High") params.sortBy = "cost-low";

    if (isLoadMore) {
       params.page = page + 1;
       dispatch(incrementPage());
    } else {
       params.page = 1;
       dispatch(resetPage());
    }
    
    runFetchAllDeliveryThunk(params);
  };

  useEffect(() => {
    fetchRestaurants(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cuisineSelected, rating, cost, sortBy]);

  const handleLoadMore = () => {
    fetchRestaurants(true);
  };

  const isInitialLoad = isLoading && page === 1;

  return (
    <div className="px-20 max-[500px]:px-7 py-8">
      <h2 className="text-3xl max-[500px]:text-2xl mb-8">
        Delivery Restaurants {location && `in ${location}`}
      </h2>
      
      {(error || fetchError) ? (
        <div className="text-center text-red-500 w-full mt-10">
          <h3 className="text-2xl font-semibold mb-2">
            Oops! Something went wrong.
          </h3>
          <p>{error || fetchError}</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap max-[500px]:flex-nowrap max-[500px]:flex-col justify-center gap-6 max-[500px]:gap-4">
            {isInitialLoad ? (
              Array.from({ length: 8 }).map((_, i) => <LoadingSkeleton key={i} />)
            ) : allDeliveryRestaurants.length > 0 ? (
              allDeliveryRestaurants.map((deliveryRestaurant) => (
                <RestaurantCard
                  key={deliveryRestaurant._id}
                  data={deliveryRestaurant}
                />
              ))
            ) : (
              <div className="text-center w-full mt-10 py-10 bg-gray-50 rounded-xl border">
                <p className="text-xl text-gray-700 font-semibold mb-2">No restaurants found.</p>
                <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
              </div>
            )}
          </div>
          
          {!isInitialLoad && hasMore && allDeliveryRestaurants.length > 0 && (
            <div className="flex justify-center mt-12">
              <button
                onClick={handleLoadMore}
                disabled={isLoading}
                className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DeliveryData;
