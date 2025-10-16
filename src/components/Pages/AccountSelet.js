"use client"


import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router"
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import GroupIcon from '@mui/icons-material/Group';
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
const AccountSelection = () => {
  const [selected, setSelected] = useState(null)
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false)
  const navigate = useNavigate()

  const accounts = [
    {
      id: "individual",
      title: "Individual",
      description: "With an individual account, you can post and view car Ads.",
      icon: <PersonOutlineOutlinedIcon className=" -mt-2 " />,
    },
    {
      id: "dealership",
      title: "Dealership",
      description:
        "With a dealership account you can get ratings you can post on feed, Your Ads will be ranked higher and you can get b...",
      icon: <GroupIcon className=" -mt-2 " />,
    },
    {
      id: "company",
      title: "Company",
      description: "These accounts are reserved for companies officially.",
      icon: <FactoryOutlinedIcon className=" -mt-2 " />,
    },
  ]

  const handleGoogleResponse = useCallback(
    (response) => {
      try {
        console.log("Google response received:", response)
        localStorage.setItem("googleIdToken", response.credential)
        const payload = JSON.parse(atob(response.credential.split(".")[1]))
        console.log("Decoded Google payload:", payload)

        localStorage.setItem("googleUserEmail", payload.email)
        localStorage.setItem("googleUserName", payload.name || payload.given_name || "Google User")
        localStorage.setItem("googleAccessToken", response.credential)

        const accountType = selected || "individual"
        localStorage.setItem("selectedAccountType", accountType)
        localStorage.setItem("userType", accountType)

        console.log("Navigating to /googlesignup")
        navigate("/googlesignup")
      } catch (error) {
        console.error("Error processing Google response:", error)
        alert("Error processing Google sign-in. Please try again.")
      }
    },
    [selected, navigate]
  )

  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        })
        setIsGoogleLoaded(true)
        console.log("Google Sign-In initialized successfully")
      } else {
        console.log("Google Sign-In not loaded yet, retrying...")
        setTimeout(initializeGoogleSignIn, 1000)
      }
    }

    setTimeout(initializeGoogleSignIn, 500)
  }, [handleGoogleResponse])

  const handleContinue = () => {
    if (selected) {
      navigate(`/${selected}`)
    }
  }

  const handleGoogleSignup = () => {
    try {
      console.log("Google signup clicked")
      console.log("Selected account:", selected)
      console.log("Google loaded:", isGoogleLoaded)

      if (!isGoogleLoaded) {
        console.log("Google not loaded, using fallback")
        const accountType = selected || "individual"
        localStorage.setItem("selectedAccountType", accountType)
        localStorage.setItem("userType", accountType)
        localStorage.setItem("googleUserEmail", "")
        localStorage.setItem("googleUserName", "")
        localStorage.setItem("googleIdToken", "fallback-token")
        localStorage.setItem("googleAccessToken", "fallback-token")
        navigate("/googlesignup")
        return
      }

      if (selected) {
        localStorage.setItem("selectedAccountType", selected)
      } else {
        localStorage.setItem("selectedAccountType", "individual")
      }

      window.google.accounts.id.prompt((notification) => {
        console.log("Google prompt notification:", notification)
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.log("Google prompt not displayed, showing manual popup")
          showGoogleButton()
        }
      })
    } catch (error) {
      console.error("Google signup error:", error)
      const accountType = selected || "individual"
      localStorage.setItem("selectedAccountType", accountType)
      localStorage.setItem("userType", accountType)
      localStorage.setItem("googleUserEmail", "fallback@gmail.com")
      localStorage.setItem("googleUserName", "Fallback User")
      localStorage.setItem("googleIdToken", "fallback-token")
      localStorage.setItem("googleAccessToken", "fallback-token")
      navigate("/googlesignup")
    }
  }

  const showGoogleButton = () => {
    const tempDiv = document.createElement("div")
    tempDiv.style.position = "fixed"
    tempDiv.style.top = "-1000px"
    document.body.appendChild(tempDiv)

    window.google.accounts.id.renderButton(tempDiv, {
      theme: "outline",
      size: "large",
      width: 250,
    })

    setTimeout(() => {
      const googleButton = tempDiv.querySelector("div[role='button']")
      if (googleButton) {
        googleButton.click()
      }
      document.body.removeChild(tempDiv)
    }, 100)
  }

  const handleBack = () => {
    navigate("/login")
  }

  return (
    <div className="h-screen bg-white flex flex-col justify-between">
      <div className="flex items-start px-4 py-3">
        <button
          className="flex items-center font-mediumPlus space-x-8 sm:gap-4"
          onClick={handleBack}
        >
          <span className="material-symbols-outlined text-[26px] text-blackColor">
            arrow_back
          </span>
          <span className="text-large font-semiBoldPlus font-mediumPlus text-blackColor">
            Choose Account
          </span>
        </button>

      </div>
      <div className="flex-1 px-4 py-2 flex mt-5">
        <div className="space-y-3 max-w-sm mx-auto w-full">
          {accounts.map((account) => {
            const isSelected = selected === account.id
            return (
              <div
                key={account.id}
                onClick={() => setSelected(account.id)}
                className={`
                  relative p-3 rounded-xl border cursor-pointer transition-all duration-200
                  ${isSelected ? "bg-black border-black text-white" : "bg-white border-black text-black"}
                `}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`
                    p-1.5 rounded-full mt-5 flex-shrink-0
                    ${isSelected ? "text-white" : ""}
                  `}
                  >
                    <span className={`w-6 h-6 ${isSelected ? "text-white" : ""}`}>{account.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`
                      font-semiBoldPlus text-[18px] mb-0.5
                      ${isSelected ? "text-white" : "text-black"}
                    `}
                    >
                      {account.title}
                    </h3>
                    <p
                      className={`
                      text-sm font-lightPlus leading-snug
                      ${isSelected ? "text-white" : "text-blackColor"}
                    `}
                    >
                      {account.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="px-4 pb-6">
        <div className="max-w-sm mx-auto space-y-2.5">
          <button
            onClick={handleGoogleSignup}
            className="w-full bg-white shadow-md text-sm font-lightPlus text-black py-4 px-4 rounded-full flex items-center justify-center gap-3 transition-colors duration-200"
          >
            <img
              src="https://static.vecteezy.com/system/resources/thumbnails/022/613/027/small/google-icon-logo-symbol-free-png.png"
              alt="Google"
              className="w-6 h-6"
            />
            Signup with Google
            {!isGoogleLoaded && <span className="text-xs"></span>}
          </button>
          <button
            onClick={handleContinue}
            disabled={!selected}
            className={`
    w-full py-4 px-4 text-sm font-lightPlus rounded-full transition-all duration-200
    ${selected ? "bg-black text-white " : "bg-black text-white opacity-10 cursor-not-allowed"}
  `}
          >
            Continue
          </button>

        </div>
      </div>
    </div>
  )
}

export default AccountSelection