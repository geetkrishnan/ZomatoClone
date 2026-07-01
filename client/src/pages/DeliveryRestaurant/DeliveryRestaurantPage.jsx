import React, { useEffect, useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { FaStar, FaMapMarkerAlt, FaSearch } from "react-icons/fa";
import { getBookmarksThunk, removeFromBookmarksThunk, addToBookmarksThunk } from "../../store";
import { BsBookmarkPlus, BsBookmarkCheckFill } from "react-icons/bs";
import { Spinner, useToast, Skeleton, SkeletonText, Box, Input, InputGroup, InputLeftElement } from "@chakra-ui/react";
import FoodCard from "../../components/DeliveryRestaurant/FoodCard";
import { useThunk } from "../../customHooks/useThunk";

const DeliveryRestaurantPage = () => {
  const { cafeId } = useParams();
  const dispatch = useDispatch();
  const { userId, bookmarks } = useSelector((state) => state.user);
  
  const [runAddToBookmarkThunk, _, addingLoader] = useThunk(addToBookmarksThunk);
  const [runGetBookmarksThunk] = useThunk(getBookmarksThunk);
  const [runRemoveBookmarkThunk, __, removingLoader] = useThunk(removeFromBookmarksThunk);
  
  const [restaurantData, setRestaurantData] = useState(null);
  const [menuCategories, setMenuCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const toast = useToast();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/v1/restaurants/${cafeId}`);
        const data = await res.json();
        
        if (res.ok) {
          setRestaurantData(data.data);
          setMenuCategories(data.data.menu || []);
        } else {
          setError(data.message || "Failed to fetch restaurant.");
        }
      } catch (err) {
        setError(err.message || "Network error.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDetails();
  }, [cafeId]);

  useEffect(() => {
    const isRestaurantBookmarked = bookmarks?.some(
      (restaurant) => restaurant?.restaurantId?._id === restaurantData?._id
    );
    setIsBookmarked(isRestaurantBookmarked);

    if (userId) {
      runGetBookmarksThunk({ userId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookmarks, restaurantData?._id, userId]);

  const handleBookmarkButton = () => {
    if (!userId) {
      toast({
        title: "Login Required",
        description: "You must be logged in to bookmark restaurants",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    const argument = { userId, restaurantId: restaurantData._id };
    if (isBookmarked) {
      runRemoveBookmarkThunk(argument);
    } else {
      runAddToBookmarkThunk(argument);
    }
  };

  const filteredCategories = useMemo(() => {
    if (!searchTerm) return menuCategories;
    const lowerSearch = searchTerm.toLowerCase();
    
    return menuCategories.map(cat => {
      const filteredItems = cat.items.filter(item => 
        item.name.toLowerCase().includes(lowerSearch) || 
        (item.description && item.description.toLowerCase().includes(lowerSearch))
      );
      return { ...cat, items: filteredItems };
    }).filter(cat => cat.items.length > 0);
  }, [menuCategories, searchTerm]);

  const scrollToCategory = (id) => {
    const element = document.getElementById(`category-${id}`);
    if (element) {
      const yOffset = -150; 
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Skeleton height="300px" borderRadius="xl" mb="6" />
        <Skeleton height="40px" width="200px" mb="4" />
        <SkeletonText mt="4" noOfLines={4} spacing="4" skeletonHeight="3" />
        <div className="mt-12">
           <Skeleton height="50px" width="100%" mb="8" />
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton height="150px" borderRadius="xl" />
              <Skeleton height="150px" borderRadius="xl" />
              <Skeleton height="150px" borderRadius="xl" />
           </div>
        </div>
      </main>
    );
  }

  if (error || !restaurantData) {
    return (
      <main className="flex flex-col justify-center items-center h-[60vh]">
        <h2 className="text-3xl font-semibold mb-4 text-gray-800">Restaurant Not Found</h2>
        <p className="text-gray-500">{error || "We couldn't find the restaurant you are looking for."}</p>
      </main>
    );
  }

  const {
    name,
    coverImage,
    logo,
    rating,
    totalReviews,
    cuisines,
    address,
    city,
    deliveryTime,
    costForTwo,
    isOpen,
    offers,
    openingHours
  } = restaurantData;

  const displayImage = coverImage || logo || "https://b.zmtcdn.com/data/pictures/chains/1/171/abcd31b911a095eaca9c859d5ceb8215_o2_featured_v2.jpg";

  return (
    <main className="bg-gray-50 min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Banner Section */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div className="relative h-64 md:h-80 w-full">
            <img src={displayImage} alt={name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
            
            {/* Badges Overlay */}
            <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
              {!isOpen && (
                <span className="bg-red-500 text-white px-4 py-1.5 rounded-full font-bold shadow-lg">
                  Currently Closed
                </span>
              )}
            </div>

            {/* Bottom Info Overlay */}
            <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="text-white">
                  <h1 className="text-4xl md:text-5xl font-bold mb-2 drop-shadow-md">{name}</h1>
                  <p className="text-lg text-gray-200 mb-1">{Array.isArray(cuisines) ? cuisines.join(", ") : cuisines}</p>
                  <p className="text-sm text-gray-300 flex items-center gap-1">
                    <FaMapMarkerAlt /> {address}, {city}
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-white">
                  <div className="flex flex-col items-center bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
                    <div className="flex items-center gap-1 font-bold text-lg">
                      <span>{rating || "New"}</span>
                      <FaStar className="text-yellow-400 text-sm" />
                    </div>
                    <span className="text-xs text-gray-200">{totalReviews || 0} reviews</span>
                  </div>
                  <div className="flex flex-col items-center bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
                    <span className="font-bold text-lg">{deliveryTime}</span>
                    <span className="text-xs text-gray-200">mins</span>
                  </div>
                  <div className="flex flex-col items-center bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
                    <span className="font-bold text-lg">₹{costForTwo}</span>
                    <span className="text-xs text-gray-200">for two</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center p-4 bg-white border-t border-gray-100">
            <div className="flex items-center gap-4">
              {offers && (
                <div className="bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
                  <span className="text-xl">🏷️</span> {offers}
                </div>
              )}
            </div>
            
            <button
              onClick={handleBookmarkButton}
              disabled={addingLoader || removingLoader}
              className={`flex items-center px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm ${
                isBookmarked 
                  ? "bg-red-50 text-red-500 border border-red-200 hover:bg-red-100" 
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              } mt-4 md:mt-0`}
            >
              {addingLoader || removingLoader ? (
                <Spinner size="sm" className="mr-2" />
              ) : isBookmarked ? (
                <BsBookmarkCheckFill className="mr-2 text-lg" />
              ) : (
                <BsBookmarkPlus className="mr-2 text-lg" />
              )}
              {isBookmarked ? "Bookmarked" : "Bookmark"}
            </button>
          </div>
        </div>

        {/* Menu Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          
          {/* Sticky Navigation & Search */}
          <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm p-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex overflow-x-auto w-full md:w-2/3 gap-3 pb-2 md:pb-0 scrollbar-hide">
                {menuCategories.map((cat) => (
                  <button 
                    key={cat._id}
                    onClick={() => scrollToCategory(cat._id)}
                    className="whitespace-nowrap px-4 py-2 rounded-full border border-gray-200 bg-gray-50 text-gray-600 font-medium hover:bg-gray-100 transition-colors text-sm"
                  >
                    {cat.name} ({cat.itemCount})
                  </button>
                ))}
              </div>
              
              <div className="w-full md:w-1/3">
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <FaSearch className="text-gray-400" />
                  </InputLeftElement>
                  <Input 
                    type="text" 
                    placeholder="Search in menu..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    focusBorderColor="red.400"
                    borderRadius="full"
                    bg="gray.50"
                  />
                </InputGroup>
              </div>
            </div>
          </div>

          {/* Menu Categories */}
          <div className="p-4 md:p-8">
            {filteredCategories.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl text-gray-500 font-medium">No menu items match your search.</p>
                <button onClick={() => setSearchTerm("")} className="mt-4 text-red-500 hover:underline">Clear Search</button>
              </div>
            ) : (
              <div className="flex flex-col gap-12">
                {filteredCategories.map((category) => (
                  <div key={category._id} id={`category-${category._id}`} className="scroll-mt-32">
                    <div className="flex items-center gap-4 mb-6">
                      <h3 className="text-2xl font-bold text-gray-800">{category.name}</h3>
                      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-semibold">
                        {category.items.length} items
                      </span>
                      <div className="flex-grow h-[1px] bg-gray-200"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {category.items.map((item) => (
                        <FoodCard key={item._id} food={item} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  );
};

export default DeliveryRestaurantPage;
