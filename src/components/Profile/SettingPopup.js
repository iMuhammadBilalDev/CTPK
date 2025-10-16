import { useNavigate } from "react-router-dom"
import { useState } from "react"
import ProfileSettings from "../../components/Profile/profile-setting/ProfileSetting" // import the component
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';// const API_BASE_URL = "https://vps.cartraderpk.com"

const SettingPopup = ({ isOpen, setIsOpen }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate()
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [showProfileSettings, setShowProfileSettings] = useState(false)

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token")

      // Call the logout API
      const response = await fetch(`${apiBaseUrl}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh_token: refreshToken,
        }),
      })

      const data = await response.json()

      if (data.status === "success") {
        // Clear all authentication tokens from localStorage
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        localStorage.removeItem("refType")

        // Close all popups
        setShowLogoutConfirmation(false)
        setIsOpen(false)

        // Redirect to login page
        navigate("/login")
      } else {
        console.error("Logout failed:", data)
        // Handle error case if needed
      }
    } catch (error) {
      console.error("Error during logout:", error)
      // Handle error case if needed
    }
  }

  return (
    <>
      {/* Overlay for settings popup */}
      {isOpen && (
        <div className="fixed inset-0 bg-blackColor bg-opacity-50 z-40" onClick={() => setIsOpen(false)}></div>
      )}

      {/* Settings Bottom Sheet Modal */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-whiteText rounded-t-3xl py-4 px-4 shadow-lg transition-transform duration-300 z-50 ${isOpen ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <h2 className="text-center text-xl text-blackColor font-semiBoldPlus mb-4">Choose an option</h2>
        <div className="flex flex-col px-6 space-y-3">
          {/* Profile Setting Button */}
          <button
            className="flex justify-between w-full items-center py-3 rounded-lg transition-colors duration-200 hover:bg-gray-100"
            onClick={() => {
              setIsOpen(false)
              setShowProfileSettings(true)
            }}
          >
            <span className="text-[15px] text-blackColor font-regular">Profile Setting</span>
            <DirectionsCarIcon className="text-xl text-gray-700" />
          </button>

          {/* Logout Button */}
          <button
            className="flex justify-between w-full items-center py-3 rounded-lg transition-colors duration-200 "
            onClick={() => setShowLogoutConfirmation(true)}
          >
            <span className="text-[15px] text-blackColor font-regular">Logout</span>
            <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 -960 960 960" width="28px" fill="#1f1f1f"><path d="M216-144q-29.7 0-50.85-21.15Q144-186.3 144-216v-528q0-29.7 21.15-50.85Q186.3-816 216-816h264v72H216v528h264v72H216Zm432-168-51-51 81-81H384v-72h294l-81-81 51-51 168 168-168 168Z" /></svg>
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirmation && (
        <>
          {/* Overlay for logout confirmation - higher z-index than settings popup */}
          <div
            className="fixed inset-0 bg-blackColor bg-opacity-50 z-50"
            onClick={() => setShowLogoutConfirmation(false)}
          ></div>

          {/* Logout confirmation modal - centered and above settings popup */}
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-whiteText rounded-3xl p-4 w-full mx-14 shadow-xl">
              <h3 className="text-2xl font-regularPlus text-blackColor text-start mb-4 ml-3 mt-2">Logout</h3>
              <p className="text-blackColor text-[15px] text-start font-lightPlus mb-4 ml-3">Do you really want to logout?</p>
              <div className="flex justify-end ">
                <button
                  className="px-2 py-2 mb-6 rounded-lg text-gray-700 font-lightPlus  text-[15px] hover:bg-gray-100"
                  onClick={() => setShowLogoutConfirmation(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-6 py-2 mb-6 rounded-lg text-[#f44336] font-lightPlus text-[15px] hover:bg-red-50"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Profile Settings Modal */}
      {showProfileSettings && (
        <>
          {/* Overlay for profile settings - higher z-index than settings popup */}
          <div
            className="fixed inset-0 bg-blackColor bg-opacity-50 z-50"
            onClick={() => setShowProfileSettings(false)}
          ></div>

          {/* Profile Settings component - full screen */}
          <div className="fixed inset-0 z-50">
            <div className="bg-whiteText h-full w-full overflow-auto">
              <ProfileSettings onClose={() => setShowProfileSettings(false)} />
            </div>
          </div>
        </>



      )}
    </>
  )
}

export default SettingPopup
