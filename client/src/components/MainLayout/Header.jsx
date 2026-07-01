import React, { useEffect, useState } from "react";
import logoBlack from "../../assets/zomatoBlack.png";
import SearchBar from "../SearchBar";
import { Link, useNavigate } from "react-router-dom";
import { clearUserDetails, fetchUserDetails, logoutThunk } from "../../store";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, Spinner, useToast } from "@chakra-ui/react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { IoCartOutline } from "react-icons/io5";
import { MdOutlineDashboard } from "react-icons/md";

const Header = ({
  showSignupPage,
  setShowSignupPage,
  showLoginPage,
  setShowLoginPage,
}) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  const { userId, name, imageUrl, role, isLoading } = useSelector(
    (state) => state.user
  );
  const { cart } = useSelector((state) => state.user);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  // ── Persistent login: try to restore session from HttpOnly cookie on mount ──
  useEffect(() => {
    if (!userId) {
      dispatch(fetchUserDetails());
    }
  }, []);

  const handleLogOut = async () => {
    setIsDropdownVisible(false);
    try {
      await dispatch(logoutThunk()).unwrap();
    } catch (_) {
      // swallow — clear local state regardless
    }
    dispatch(clearUserDetails());
    toast({
      title: "Logged out successfully",
      status: "success",
      duration: 4000,
      isClosable: true,
    });
    navigate("/");
  };

  const isLoggedIn = Boolean(userId);

  return (
    <div className="flex items-center max-[500px]:justify-between max-[500px]:px-4 max-[500px]:shadow-xl gap-6 max-[500px]:gap-1 py-2 max-[500px]:py-4 pl-[70px] max-[900px]:pl-0">
      <Link to="/">
        <img
          src={logoBlack}
          alt="zomato logo"
          className="w-36 max-[500px]:w-24"
        />
      </Link>
      <div className="max-[500px]:hidden w-[55%] max-[500px]:w-[90%]">
        <SearchBar />
      </div>

      {isLoggedIn ? (
        <section className="flex items-center gap-4">
          {/* Restaurant dashboard link */}
          {role === "restaurant" && (
            <Link
              to="/restaurant/dashboard"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:text-red-700 transition"
            >
              <MdOutlineDashboard size={18} />
              <span className="hidden md:inline">Dashboard</span>
            </Link>
          )}

          <div className="flex gap-2 items-center ml-4 max-[500px]:ml-0 relative cursor-pointer">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="profile_pic"
                className="rounded-full object-cover w-7 h-7"
                onClick={() => setIsDropdownVisible(!isDropdownVisible)}
              />
            ) : (
              <Avatar
                onClick={() => setIsDropdownVisible(!isDropdownVisible)}
                size="sm"
              />
            )}
            {isLoading ? (
              <Spinner size="sm" />
            ) : (
              <span
                onClick={() => setIsDropdownVisible(!isDropdownVisible)}
                className="capitalize font-medium text-gray-700 hidden md:inline"
              >
                {name}
              </span>
            )}
            {isDropdownVisible ? (
              <IoIosArrowUp
                onClick={() => setIsDropdownVisible(!isDropdownVisible)}
              />
            ) : (
              <IoIosArrowDown
                onClick={() => setIsDropdownVisible(!isDropdownVisible)}
              />
            )}
            {isDropdownVisible && (
              <DropdownModal
                role={role}
                userId={userId}
                isDropdownVisible={isDropdownVisible}
                setIsDropdownVisible={setIsDropdownVisible}
                onLogOut={handleLogOut}
              />
            )}
          </div>

          <Link
            to={`/explore/cart/${userId}`}
            className="relative cursor-pointer hover:scale-110"
          >
            <IoCartOutline className="text-primary text-2xl" />
            {cart?.length > 0 && (
              <span className="absolute -top-1 -right-1 text-[8px] bg-primary text-white rounded-full w-3 h-3 flex justify-center items-center">
                {cart.length}
              </span>
            )}
          </Link>
        </section>
      ) : (
        <div className="flex items-center gap-8 text-lg text-gray-500 tracking-wider ml-24">
          <span
            onClick={() => setShowLoginPage(!showLoginPage)}
            className="cursor-pointer hover:text-gray-800 transition"
          >
            Log in
          </span>
          <span
            onClick={() => setShowSignupPage(!showSignupPage)}
            className="cursor-pointer hover:text-gray-800 transition"
          >
            Sign up
          </span>
        </div>
      )}
    </div>
  );
};

export default Header;

function DropdownModal({ role, userId, isDropdownVisible, setIsDropdownVisible, onLogOut }) {
  return (
    <main className="flex flex-col shadow-xl absolute -bottom-36 right-0 rounded-lg z-20 border-[0.5px] bg-white min-w-[140px]">
      {role === "restaurant" && (
        <Link
          to="/restaurant/dashboard"
          onClick={() => setIsDropdownVisible(false)}
          className="p-3 pr-10 hover:bg-gray-100 text-sm font-medium text-primary"
        >
          Dashboard
        </Link>
      )}
      <Link
        to="/explore/profile"
        onClick={() => setIsDropdownVisible(false)}
        className="p-3 pr-10 hover:bg-gray-100 text-sm"
      >
        Profile
      </Link>
      <Link
        to="/explore/bookmarks"
        onClick={() => setIsDropdownVisible(false)}
        className="p-3 pr-10 hover:bg-gray-100 text-sm"
      >
        Bookmarks
      </Link>
      <span
        className="p-3 pr-10 hover:bg-red-50 text-sm text-red-600 cursor-pointer"
        onClick={onLogOut}
      >
        Log out
      </span>
    </main>
  );
}
