"use client";

import { useState } from "react";
import home from "../../assets/images/ctbalck.png";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import "../../styles/theme.css";
import { useAuth } from "../../components/Protected/UseAuth";
import { Loader2 } from "lucide-react";
import { auth } from "../../firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const LoginForm = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const { login } = useAuth();
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const navigate = useNavigate();

  const getLocation = () => {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude.toString(),
              longitude: position.coords.longitude.toString(),
            });
          },
          () => {
            resolve({
              latitude: "33.6844",
              longitude: "73.0479",
            });
          }
        );
      } else {
        resolve({
          latitude: "33.6844",
          longitude: "73.0479",
        });
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = { email: "", password: "" };

    if (!email.trim()) newErrors.email = "Please enter your email.";
    if (!password.trim()) newErrors.password = "Please enter your password.";

    setErrors(newErrors);
    setApiError("");

    if (!newErrors.email && !newErrors.password) {
      setLoginLoading(true);
      try {
        const location = await getLocation();
        const response = await axios.post(`${apiBaseUrl}/api/auth/login`, {
          email,
          password,
          latitude: location.latitude,
          longitude: location.longitude,
        });

        if (response.data.status === "success") {
          const { access_token, refresh_token, refType } =
            response.data.payload;
          login(access_token, refresh_token);
          localStorage.setItem("accessToken", access_token);
          localStorage.setItem("refreshToken", refresh_token);
          localStorage.setItem("userType", refType);
          navigate("/");
        } else {
          setApiError("Login failed. Please try again.");
        }
      } catch (error) {
        console.error("Login error:", error.response?.data);
        setApiError(
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Login failed. Please try again."
        );
      } finally {
        setLoginLoading(false);
      }
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    provider.addScope("email");
    provider.addScope("profile");

    setGoogleLoading(true);
    setApiError("");

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const idToken = credential?.idToken || (await user.getIdToken(true));

      if (!idToken) {
        throw new Error("Failed to get Google ID token");
      }

      // Store Google tokens and user info
      localStorage.setItem("googleIdToken", idToken);
      localStorage.setItem("googleAccessToken", credential?.accessToken || "");
      localStorage.setItem("googleUserEmail", user.email || "");
      localStorage.setItem("googleUserName", user.displayName || "");
      localStorage.setItem("userType", "Individual");

      // Redirect to signup (adjust based on your needs)
      navigate("/googlesignup");
    } catch (error) {
      console.error("Google authentication error:", error);
      setApiError("Google authentication failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-start min-h-screen font-poppins px-4">
      <div className="w-full max-w-md bg-whiteText overflow-hidden p-2">
        <div className="text-center">
          <img
            src={home || "/placeholder.svg"}
            alt="Car Trader Logo"
            className="w-60 mx-auto mb-4"
          />
          {apiError && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
              {apiError}
            </div>
          )}
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <div
                className={`relative border-[1px] rounded-lg transition-all ${errors.email
                  ? "border-[#b3261e] focus-within:ring-[#b3261e]"
                  : "border-black focus-within:ring-black"
                  }`}
              >
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 -960 960 960"
                    className="size-4"
                    style={{ color: "var(--icon-color)", fill: "currentColor" }}
                  >
                    <path d="M168-192q-29 0-50.5-21.5T96-264v-432q0-29 21.5-50.5T168-768h624q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-192H168Zm312-240 312-179v-85L480-517 168-696v85l312 179Z" />
                  </svg>

                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`peer bg-transparent h-12 w-full pl-12 pr-4 rounded-lg text-black placeholder-transparent focus:ring-2 focus:outline-none ${errors.email ? "focus:ring-red-500" : "focus:ring-black"
                    }`}
                  placeholder="Email"
                />
                <label
                  htmlFor="email"
                  className="absolute left-12 -top-3 text-small px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:text-placeholderColor peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm transition-all"
                >
                  Email
                </label>
              </div>
              {errors.email && (
                <p className="text-[#b3261e] flex justify-start text-xs pl-3 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div
                className={`relative border-[1px] rounded-lg transition-all ${errors.password
                  ? "border-[#b3261e] focus-within:ring-[#b3261e]"
                  : "border-black focus-within:ring-black"
                  }`}
              >
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 -960 960 960"
                    className="size-4"
                    style={{ color: "var(--icon-color)", fill: "currentColor" }}
                  >
                    <path d="M288-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 120q-100 0-170-70T48-480q0-100 70-170t170-70q78 0 140.5 46.5T516-552h324l72 72-132 159-84-87-72 72-72-72h-36q-24 75-86.93 121.5Q366.15-240 288-240Z" />
                  </svg>

                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`peer bg-transparent h-12 w-full pl-12 pr-4 rounded-lg text-black placeholder-transparent focus:ring-2 focus:outline-none ${errors.password ? "focus:ring-red-500" : "focus:ring-black"
                    }`}
                  placeholder="Enter your password"
                />
                <label
                  htmlFor="password"
                  className="absolute left-12 -top-3 text-small text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:text-placeholderColor peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm transition-all"
                >
                  Password
                </label>
                <span
                  className={`absolute inset-y-0 right-4 flex items-center cursor-pointer ${errors.password ? "text-[#b3261e]" : ""
                    }`}
                  style={!errors.password ? { color: "var(--icon-color)" } : {}}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>
              {errors.password && (
                <p className="text-[#b3261e] flex justify-start text-xs pl-3 mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                disabled={loginLoading}
                className={`w-full py-4 px-6 rounded-full focus:outline-none text-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center 
    ${loginLoading ? 'bg-gray-200 text-blackColor' : 'bg-blackColor text-whiteText'}`}
              >
                {loginLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blackColor" />
                ) : (
                  'Login'
                )}
              </button>


              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full flex items-center justify-center py-4 px-6 border border-t-0 text-sm rounded-full text-blackColor focus:outline-none transition shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {googleLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blackColor" />
                ) : (
                  <>
                    <img
                      src="https://static.vecteezy.com/system/resources/thumbnails/022/613/027/small/google-icon-logo-symbol-free-png.png"
                      alt="Google Logo"
                      className="w-5 h-5 mr-2"
                    />
                    Login with Google
                  </>
                )}
              </button>
            </div>
            <div className="">
              <div className="flex w-full rounded-full px-6 py-3  justify-center items-center -mt-3">
                <Link
                  to="/resetpassword"
                  className="text-[#36a0f4] text-sm font-regularPlus hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="text-center mt-3 text-medium text-iconColor">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="font-semiBoldPlus text-[14px] text-[#2196f3] hover:underline"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
