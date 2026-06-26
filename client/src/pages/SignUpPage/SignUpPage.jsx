import React, { useEffect, useState } from "react";
import { ImCross } from "react-icons/im";
import { useThunk } from "../../customHooks/useThunk";
import { Spinner, useToast } from "@chakra-ui/react";
import { PiEyeClosed, PiEye } from "react-icons/pi";
import { MdOutlineRestaurant, MdPerson, MdAdminPanelSettings } from "react-icons/md";
import { signupThunk, otpVerifyThunk } from "../../store";

// ─── Role configuration ───────────────────────────────────────────────────────
const ROLES = [
  {
    id: "customer",
    label: "Customer",
    icon: MdPerson,
    description: "Order food from your favourite restaurants",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    icon: MdOutlineRestaurant,
    description: "List your restaurant and manage orders",
  },
  {
    id: "admin",
    label: "Admin",
    icon: MdAdminPanelSettings,
    description: "Manage the platform (invite only)",
  },
];

/**
 * SignUpPage
 *
 * Three-step flow:
 *  Step 1: Role selection
 *  Step 2: Registration form  → POST /api/v1/auth/register
 *  Step 3: OTP entry          → POST /api/v1/auth/verify-otp
 */
const SignUpPage = ({
  showSignupPage,
  setShowSignupPage,
  showLoginPage,
  setShowLoginPage,
}) => {
  // ── Step & role state ─────────────────────────────────────────────────────
  const [step, setStep] = useState("role"); // "role" | "register" | "otp"
  const [selectedRole, setSelectedRole] = useState(null);

  // ── Registration form state ───────────────────────────────────────────────
  const [signUpDetails, setSignUpDetails] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    restaurantName: "",
    adminInviteCode: "",
    agreementChecked: false,
  });
  const [passwordVisibility, setPasswordVisibility] = useState(false);

  // ── OTP state ─────────────────────────────────────────────────────────────
  const [otpCode, setOtpCode] = useState("");

  const toast = useToast();

  // ── Thunks ────────────────────────────────────────────────────────────────
  const [runSignupThunk, signUpData, isSignupLoading, signupError] =
    useThunk(signupThunk);
  const [runOtpVerify, otpData, isOtpLoading, otpError] =
    useThunk(otpVerifyThunk);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleInputChange = (e) => {
    setSignUpDetails({ ...signUpDetails, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep("register");
  };

  const handleSwitchToLogin = () => {
    setShowSignupPage(!showSignupPage);
    setShowLoginPage(!showLoginPage);
  };

  const handleSubmitRegister = (e) => {
    e.preventDefault();

    const baseValid =
      signUpDetails.name &&
      signUpDetails.email &&
      signUpDetails.phone &&
      signUpDetails.password &&
      signUpDetails.agreementChecked;

    const roleValid =
      (selectedRole === "restaurant" && signUpDetails.restaurantName) ||
      (selectedRole === "admin" && signUpDetails.adminInviteCode) ||
      (selectedRole === "customer") ||
      (selectedRole === "delivery");

    if (!baseValid || !roleValid) {
      toast({
        title: "Please fill all required fields",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    runSignupThunk({
      name: signUpDetails.name,
      email: signUpDetails.email,
      phone: signUpDetails.phone,
      password: signUpDetails.password,
      role: selectedRole,
      restaurantName: signUpDetails.restaurantName || undefined,
      adminInviteCode: signUpDetails.adminInviteCode || undefined,
    });
  };

  const handleSubmitOtp = (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 4) {
      toast({
        title: "Enter the 4-digit OTP",
        description: "Check your email inbox for the verification code.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      return;
    }
    runOtpVerify({ identifier: signUpDetails.email, code: otpCode, purpose: "registration" });
  };

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (signUpData && Object.keys(signUpData).length && !isSignupLoading && !signupError) {
      toast({
        title: "Account created!",
        description: "We sent a verification code to your email.",
        status: "info",
        duration: 6000,
        isClosable: true,
      });
      setStep("otp");
    } else if (signupError) {
      toast({
        title: "Sign Up failed",
        description:
          typeof signupError === "string" ? signupError : signupError?.message || "Something went wrong.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  }, [signUpData, signupError, isSignupLoading]);

  useEffect(() => {
    if (otpData && !isOtpLoading && !otpError) {
      setShowSignupPage(false);
      toast({
        title: "Email verified!",
        description: "You can now log in to your account.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } else if (otpError) {
      toast({
        title: "OTP verification failed",
        description:
          typeof otpError === "string" ? otpError : otpError?.message || "Invalid or expired OTP.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  }, [otpData, otpError, isOtpLoading, setShowSignupPage]);

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <main className="bg-black/90 fixed inset-0 flex justify-center items-center z-10 p-4">
      <div className="bg-white flex flex-col p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">

        {/* ── Header ── */}
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            {step !== "role" && (
              <button
                onClick={() => step === "otp" ? setStep("register") : setStep("role")}
                className="text-gray-400 hover:text-gray-700 text-sm mr-1"
              >
                ← Back
              </button>
            )}
            <span className="text-2xl text-gray-700 font-semibold">
              {step === "role" && "Create Account"}
              {step === "register" && `Sign up as ${ROLES.find(r => r.id === selectedRole)?.label}`}
              {step === "otp" && "Verify Email"}
            </span>
          </div>
          <ImCross
            onClick={() => setShowSignupPage(!showSignupPage)}
            className="cursor-pointer text-gray-500 hover:text-black"
          />
        </header>

        {/* ════════════════════════════════════════════════════════════════
            STEP 1 — Role selection
        ════════════════════════════════════════════════════════════════ */}
        {step === "role" && (
          <>
            <p className="text-sm text-gray-500 mb-5">I want to join as a…</p>
            <div className="flex flex-col gap-3 mb-6">
              {ROLES.map((role) => {
                const Icon = role.icon;
                return (
                  <button
                    key={role.id}
                    onClick={() => handleRoleSelect(role.id)}
                    className="flex items-center gap-4 border-2 border-gray-200 rounded-xl p-4 text-left
                               hover:border-primary hover:bg-red-50 transition-all group"
                  >
                    <span className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100
                                     group-hover:bg-primary group-hover:text-white text-primary transition-all">
                      <Icon size={20} />
                    </span>
                    <div>
                      <p className="font-semibold text-gray-800">{role.label}</p>
                      <p className="text-xs text-gray-500">{role.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <footer className="text-sm text-gray-600 text-center">
              Already have an account?{" "}
              <span onClick={handleSwitchToLogin} className="text-primary cursor-pointer font-medium">
                Login
              </span>
            </footer>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════
            STEP 2 — Registration form
        ════════════════════════════════════════════════════════════════ */}
        {step === "register" && (
          <>
            <form className="flex flex-col gap-3 border-b pb-6 mb-4">

              {/* Common fields */}
              <input
                type="text"
                placeholder="Full Name"
                name="name"
                required
                value={signUpDetails.name}
                onChange={handleInputChange}
                className="outline-none border rounded-lg p-2 text-gray-600 focus:border-primary transition"
              />
              <input
                type="email"
                placeholder="Email address"
                name="email"
                required
                value={signUpDetails.email}
                onChange={handleInputChange}
                className="outline-none border rounded-lg p-2 text-gray-600 focus:border-primary transition"
              />
              <input
                type="tel"
                placeholder="Phone number (e.g. +911234567890)"
                name="phone"
                required
                value={signUpDetails.phone}
                onChange={handleInputChange}
                className="outline-none border rounded-lg p-2 text-gray-600 focus:border-primary transition"
              />

              {/* Password */}
              <div className="flex items-center justify-between p-2 rounded-lg border focus-within:border-primary transition">
                <input
                  type={passwordVisibility ? "text" : "password"}
                  placeholder="Create Password"
                  name="password"
                  required
                  value={signUpDetails.password}
                  onChange={handleInputChange}
                  className="outline-none text-gray-600 flex-1"
                />
                <button type="button" onClick={() => setPasswordVisibility(!passwordVisibility)}>
                  {passwordVisibility ? <PiEye className="text-gray-400" /> : <PiEyeClosed className="text-gray-400" />}
                </button>
              </div>
              <p className="text-xs text-gray-400 -mt-1">
                8+ chars · uppercase · lowercase · digit · special character
              </p>

              {/* Restaurant-specific field */}
              {selectedRole === "restaurant" && (
                <input
                  type="text"
                  placeholder="Restaurant Name"
                  name="restaurantName"
                  required
                  value={signUpDetails.restaurantName}
                  onChange={handleInputChange}
                  className="outline-none border rounded-lg p-2 text-gray-600 focus:border-primary transition"
                />
              )}

              {/* Admin-specific field */}
              {selectedRole === "admin" && (
                <div className="flex flex-col gap-1">
                  <input
                    type="password"
                    placeholder="Admin Invite Code"
                    name="adminInviteCode"
                    required
                    value={signUpDetails.adminInviteCode}
                    onChange={handleInputChange}
                    className="outline-none border rounded-lg p-2 text-gray-600 focus:border-red-500 transition border-yellow-400"
                  />
                  <p className="text-xs text-yellow-600">
                    ⚠ Contact your platform administrator to obtain an invite code.
                  </p>
                </div>
              )}

              {/* Agreement */}
              <label htmlFor="signup-checkbox" className="text-sm flex items-start text-gray-400 gap-2 mt-1">
                <input
                  id="signup-checkbox"
                  type="checkbox"
                  checked={signUpDetails.agreementChecked}
                  onChange={(e) =>
                    setSignUpDetails({ ...signUpDetails, agreementChecked: e.target.checked })
                  }
                  className="accent-primary w-4 h-4 mt-0.5 flex-shrink-0"
                />
                <p>
                  I agree to Zomato&apos;s{" "}
                  <span className="text-primary font-medium">Terms of Service, Privacy Policy</span>{" "}
                  and <span className="text-primary font-medium">Content Policies</span>
                </p>
              </label>

              <button
                onClick={handleSubmitRegister}
                disabled={!signUpDetails.agreementChecked || isSignupLoading}
                className={`${
                  signUpDetails.agreementChecked ? "bg-primary hover:bg-red-600" : "bg-gray-300 cursor-not-allowed"
                } text-white p-2 rounded-lg transition font-medium`}
              >
                {isSignupLoading ? <Spinner size="sm" /> : "Create Account"}
              </button>
            </form>

            <footer className="text-sm text-gray-600 text-center">
              Already have an account?{" "}
              <span onClick={handleSwitchToLogin} className="text-primary cursor-pointer font-medium">
                Login
              </span>
            </footer>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════
            STEP 3 — OTP verification
        ════════════════════════════════════════════════════════════════ */}
        {step === "otp" && (
          <>
            <p className="text-sm text-gray-500 mb-5">
              We sent a 4-digit code to{" "}
              <span className="font-semibold text-gray-800">{signUpDetails.email}</span>.
              Enter it below to activate your account.
            </p>
            <form className="flex flex-col gap-4 border-b pb-6 mb-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="• • • •"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="outline-none border rounded-lg p-3 tracking-[0.5em] text-center
                           text-2xl font-bold text-gray-700 focus:border-primary transition"
              />
              <button
                onClick={handleSubmitOtp}
                disabled={isOtpLoading}
                className="bg-primary hover:bg-red-600 text-white p-2 rounded-lg transition font-medium"
              >
                {isOtpLoading ? <Spinner size="sm" /> : "Verify & Continue"}
              </button>
            </form>
            <footer className="text-sm text-gray-600 text-center">
              Entered wrong email?{" "}
              <span onClick={() => setStep("register")} className="text-primary cursor-pointer font-medium">
                Go back
              </span>
            </footer>
          </>
        )}
      </div>
    </main>
  );
};

export default SignUpPage;
