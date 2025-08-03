// "use client"

// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { X, Check, Star, CreditCard, Crown, Zap, Shield, Users, TrendingUp, Gift } from "lucide-react"
// import { useAuth } from "@/lib/auth"

// interface SubscriptionModalProps {
//   isOpen: boolean
//   onClose: () => void
//   onSubscribe: () => void
// }

// declare global {
//   interface Window {
//     Razorpay: any
//   }
// }

// export function SubscriptionModal({ isOpen, onClose, onSubscribe }: SubscriptionModalProps) {
//   const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("yearly")
//   const [isProcessing, setIsProcessing] = useState(false)
//   const { user, updateSubscription } = useAuth()

//   const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
//   const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID


//   const plans = {
//     monthly: {
//       name: "Monthly Plan",
//       price: 3500,
//       duration: 30,
//       savings: 0,
//     },
//     yearly: {
//       name: "Yearly Plan",
//       price: 36000,
//       duration: 365,
//       savings: 6000,
//     },
//   }

//   const loadRazorpayScript = () => {
//     return new Promise((resolve) => {
//       const script = document.createElement("script")
//       script.src = "https://checkout.razorpay.com/v1/checkout.js"
//       script.onload = () => resolve(true)
//       script.onerror = () => resolve(false)
//       document.body.appendChild(script)
//     })
//   }

//   const createRazorpayOrder = async (planData: any) => {
//     try {
//       const response = await fetch(`${API_BASE_URL}/razorpay/create-order`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           amount: planData.price,
//           currency: "INR",
//           planName: planData.name,
//           userId: user?.id,
//           mobileNumber: user?.mobileNumber || "9075063779", 
//         }),
//       })

//       // console.log("Creating Razorpay order with response:", await response.json())

//       if (!response.ok) {
//         throw new Error("Failed to create order")
//       }

//       return await response.json()
//     } catch (error) {
//       console.error("Error creating Razorpay order:", error)
//       throw error
//     }
//   }

//   const verifyPayment = async (paymentData: any) => {

//     console.log("Verifying payment with data:", paymentData)
//     try {
//       const response = await fetch(`${API_BASE_URL}/razorpay/verify-payment`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(paymentData),
//       })

//       if (!response.ok) {
//         throw new Error("Payment verification failed")
//       }

//       return await response.json()
//     } catch (error) {
//       console.error("Error verifying payment:", error)
//       throw error
//     }
//   }

//   const handleSubscribe = async () => {
//     if (!user) {
//       alert("Please login to subscribe")
//       return
//     }

//     setIsProcessing(true)

//     try {
//       // Load Razorpay script
//       const scriptLoaded = await loadRazorpayScript()
//       if (!scriptLoaded) {
//         throw new Error("Failed to load Razorpay script")
//       }

//       const planData = plans[selectedPlan]

//       // Create Razorpay order
//       const orderData = await createRazorpayOrder(planData)

//       console.log("Razorpay order created:", await orderData)

//       const options = {
//         key: RAZORPAY_KEY_ID, // Your Razorpay key ID,
//         amount: orderData.amount,
//         currency: orderData.currency,
//         name: "Winsizer",
//         description: `${planData.name} Subscription`,
//         order_id: orderData.orderId,
//         handler: async (response: any) => {
//           try {
//             // Verify payment on backend

//             console.log("Payment response:", response)
//             console.log("Verifying payment with order data:", orderData)
//             const verificationResult = await verifyPayment({
//               razorpay_order_id: response.razorpay_order_id,
//               razorpay_payment_id: response.razorpay_payment_id,
//               razorpay_signature: response.razorpay_signature,
//               planName: planData.name,
//               planPrice: planData.price,
//               userId: user.id,
//             })

//             console.log("Payment verification result:", await verificationResult)

//             if ( await verificationResult.status == "success") {
//               // Update user subscription in frontend
//               updateSubscription(selectedPlan)

//               // Show success message
//               alert("Subscription activated successfully!")

//               // Call success callback
//               onSubscribe()
//               onClose()
//             } else {
//               throw new Error("Payment verification failed")
//             }
//           } catch (error) {
//             console.error("Payment verification error:", error)
//             alert("Payment verification failed. Please contact support.")
//           }
//         },
//         prefill: {
//           name: user.name,
//           email: user.email,
//           contact: user.phone || "",
//         },
//         notes: {
//           plan: planData.name,
//           userId: user.id,
//         },
//         theme: {
//           color: "#2563eb",
//         },
//         modal: {
//           ondismiss: () => {
//             setIsProcessing(false)
//           },
//         },
//       }

//       console.log("Razorpay options:", options  )

//       const razorpay = new window.Razorpay(options)
//       razorpay.open()
//     } catch (error) {
//       console.error("Subscription error:", error)
//       alert("Failed to initiate payment. Please try again.")
//       setIsProcessing(false)
//     }
//   }

//   if (!isOpen) return null

//   return (
//     <div className="z-[9999] fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-md p-4">
//       <div className="relative w-full max-w-5xl max-h-[95vh] overflow-y-auto">
//         <Card className="bg-white shadow-2xl border-0 rounded-2xl overflow-hidden">
//           {/* Enhanced Header */}
//           <CardHeader className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 text-white">
//             <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
//             <div className="top-0 right-0 absolute bg-white/10 rounded-full w-32 h-32 -translate-y-16 translate-x-16"></div>
//             <div className="bottom-0 left-0 absolute bg-white/10 rounded-full w-24 h-24 -translate-x-12 translate-y-12"></div>

//             <button
//               onClick={onClose}
//               className="top-6 right-6 absolute flex justify-center items-center bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 hover:scale-110 transition-all duration-200"
//             >
//               <X className="w-5 h-5" />
//             </button>

//             <div className="z-10 relative">
//               <div className="flex items-center mb-4">
//                 <div className="flex justify-center items-center bg-white/20 mr-4 rounded-xl w-12 h-12">
//                   <Crown className="w-6 h-6 text-yellow-300" />
//                 </div>
//                 <div>
//                   <CardTitle className="font-bold text-3xl">Upgrade Your Plan</CardTitle>
//                   <p className="text-blue-100 text-lg">Unlock premium features and grow your business</p>
//                 </div>
//               </div>

//               <div className="flex items-center space-x-6 mt-6">
//                 <div className="flex items-center text-blue-100">
//                   <Shield className="mr-2 w-5 h-5" />
//                   <span className="text-sm">Secure Payment</span>
//                 </div>
//                 <div className="flex items-center text-blue-100">
//                   <Users className="mr-2 w-5 h-5" />
//                   <span className="text-sm">500+ Happy Customers</span>
//                 </div>
//                 <div className="flex items-center text-blue-100">
//                   <TrendingUp className="mr-2 w-5 h-5" />
//                   <span className="text-sm">Boost Your Sales</span>
//                 </div>
//               </div>
//             </div>
//           </CardHeader>

//           <CardContent className="p-8">
//             {/* Benefits Banner */}
//             <div className="bg-gradient-to-r from-green-50 to-emerald-50 mb-8 p-6 border border-green-200 rounded-xl">
//               <div className="flex justify-between items-center">
//                 <div className="flex items-center">
//                   <div className="flex justify-center items-center bg-green-100 mr-4 rounded-xl w-12 h-12">
//                     <Gift className="w-6 h-6 text-green-600" />
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-lg">Limited Time Offer!</h3>
//                     <p className="text-green-700">Upgrade now and get 2 months free with yearly plan</p>
//                   </div>
//                 </div>
//                 <div className="text-right">
//                   <div className="font-bold text-green-600 text-2xl">Save ₹6,000</div>
//                   <div className="text-green-600 text-sm">+ Free Meta Ads</div>
//                 </div>
//               </div>
//             </div>

//             {/* Plan Comparison */}
//             <div className="gap-8 grid grid-cols-1 lg:grid-cols-2 mb-8">
//               {/* Monthly Plan */}
//               <Card
//                 className={`cursor-pointer transition-all duration-300 transform hover:scale-105 ${selectedPlan === "monthly"
//                     ? "border-2 border-blue-500 shadow-xl ring-4 ring-blue-100"
//                     : "border border-gray-200 hover:shadow-lg hover:border-gray-300"
//                   }`}
//                 onClick={() => setSelectedPlan("monthly")}
//               >
//                 <CardContent className="relative p-6 text-center">
//                   {selectedPlan === "monthly" && (
//                     <div className="-top-3 left-1/2 absolute -translate-x-1/2 transform">
//                       <div className="bg-blue-600 px-4 py-1 rounded-full font-medium text-white text-sm">Selected</div>
//                     </div>
//                   )}

//                   <div className="mb-6">
//                     <div className="flex justify-center items-center bg-blue-100 mx-auto mb-4 rounded-2xl w-16 h-16">
//                       <Zap className="w-8 h-8 text-blue-600" />
//                     </div>
//                     <h3 className="mb-2 font-bold text-gray-900 text-2xl">Monthly Plan</h3>
//                     <div className="mb-1 font-bold text-gray-900 text-4xl">₹3,500</div>
//                     <p className="text-gray-600">per month</p>
//                   </div>

//                   <ul className="space-y-4 mb-6 text-left">
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">Unlimited product listings</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">GST invoice generator</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">Glass cutting calculator</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">Import support</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">Priority customer support</span>
//                     </li>
//                   </ul>

//                   {selectedPlan === "monthly" && (
//                     <div className="flex justify-center items-center bg-blue-600 mx-auto rounded-full w-8 h-8">
//                       <Check className="w-5 h-5 text-white" />
//                     </div>
//                   )}
//                 </CardContent>
//               </Card>

//               {/* Yearly Plan */}
//               <Card
//                 className={`cursor-pointer transition-all duration-300 transform hover:scale-105 relative ${selectedPlan === "yearly"
//                     ? "border-2 border-green-500 shadow-xl ring-4 ring-green-100"
//                     : "border border-gray-200 hover:shadow-lg hover:border-gray-300"
//                   }`}
//                 onClick={() => setSelectedPlan("yearly")}
//               >
//                 <div className="-top-4 left-1/2 absolute -translate-x-1/2 transform">
//                   <div className="bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg px-6 py-2 rounded-full font-bold text-white text-sm">
//                     🎉 MOST POPULAR
//                   </div>
//                 </div>

//                 <CardContent className="relative p-6 text-center">
//                   {selectedPlan === "yearly" && (
//                     <div className="-top-3 left-1/2 absolute -translate-x-1/2 transform">
//                       <div className="bg-green-600 px-4 py-1 rounded-full font-medium text-white text-sm">Selected</div>
//                     </div>
//                   )}

//                   <div className="mb-6">
//                     <div className="flex justify-center items-center bg-gradient-to-br from-green-100 to-emerald-100 mx-auto mb-4 rounded-2xl w-16 h-16">
//                       <Crown className="w-8 h-8 text-green-600" />
//                     </div>
//                     <h3 className="mb-2 font-bold text-gray-900 text-2xl">Yearly Plan</h3>
//                     <div className="flex justify-center items-center mb-2">
//                       <div className="font-bold text-gray-900 text-4xl">₹36,000</div>
//                       <div className="ml-2">
//                         <div className="text-gray-500 text-lg line-through">₹42,000</div>
//                       </div>
//                     </div>
//                     <p className="text-gray-600">per year</p>
//                     <div className="inline-flex items-center bg-green-100 mt-2 px-3 py-1 rounded-full font-medium text-green-800 text-sm">
//                       <Star className="mr-1 w-4 h-4" />
//                       Save ₹6,000
//                     </div>
//                   </div>

//                   <ul className="space-y-4 mb-6 text-left">
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
//                         <Check className="w-3 h-3 text-green-600" />
//                       </div>
//                       <span className="text-sm">Everything in Monthly Plan</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
//                         <Star className="w-3 h-3 text-white" />
//                       </div>
//                       <span className="font-semibold text-blue-600 text-sm">Free Meta Ads (₹12,000 value)</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
//                         <Star className="w-3 h-3 text-white" />
//                       </div>
//                       <span className="font-semibold text-blue-600 text-sm">Boosted listings</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
//                         <Star className="w-3 h-3 text-white" />
//                       </div>
//                       <span className="font-semibold text-blue-600 text-sm">WhatsApp lead system</span>
//                     </li>
//                     <li className="flex items-center">
//                       <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
//                         <Star className="w-3 h-3 text-white" />
//                       </div>
//                       <span className="font-semibold text-blue-600 text-sm">Dedicated account manager</span>
//                     </li>
//                   </ul>

//                   {selectedPlan === "yearly" && (
//                     <div className="flex justify-center items-center bg-green-600 mx-auto rounded-full w-8 h-8">
//                       <Check className="w-5 h-5 text-white" />
//                     </div>
//                   )}
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Action Buttons */}
//             <div className="space-y-4">
//               <Button
//                 onClick={handleSubscribe}
//                 disabled={isProcessing}
//                 className={`w-full py-4 text-lg font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 ${selectedPlan === "yearly"
//                     ? "bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800"
//                     : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
//                   } text-white disabled:opacity-50 disabled:transform-none`}
//               >
//                 {isProcessing ? (
//                   <div className="flex justify-center items-center">
//                     <div className="mr-3 border-2 border-white border-t-transparent rounded-full w-6 h-6 animate-spin"></div>
//                     Processing Payment...
//                   </div>
//                 ) : (
//                   <div className="flex justify-center items-center">
//                     <CreditCard className="mr-3 w-6 h-6" />
//                     Pay ₹{plans[selectedPlan].price.toLocaleString()} -{" "}
//                     {selectedPlan === "monthly" ? "Monthly" : "Yearly"} Plan
//                     {selectedPlan === "yearly" && (
//                       <span className="bg-white/20 ml-2 px-2 py-1 rounded-full text-sm">Save ₹6,000</span>
//                     )}
//                   </div>
//                 )}
//               </Button>

//               <div className="space-y-2 text-center">
//                 <p className="flex justify-center items-center text-gray-600 text-sm">
//                   <Shield className="mr-2 w-4 h-4 text-green-600" />
//                   Secure payment powered by Razorpay • Cancel anytime
//                 </p>
//                 <p className="text-gray-500 text-xs">
//                   30-day money-back guarantee • No hidden fees • Instant activation
//                 </p>
//               </div>
//             </div>

//             {/* Trust Indicators */}
//             <div className="mt-8 pt-6 border-gray-200 border-t">
//               <div className="gap-4 grid grid-cols-3 text-center">
//                 <div className="flex flex-col items-center">
//                   <div className="flex justify-center items-center bg-blue-100 mb-2 rounded-full w-12 h-12">
//                     <Shield className="w-6 h-6 text-blue-600" />
//                   </div>
//                   <div className="font-medium text-gray-900 text-sm">Secure</div>
//                   <div className="text-gray-600 text-xs">SSL Encrypted</div>
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <div className="flex justify-center items-center bg-green-100 mb-2 rounded-full w-12 h-12">
//                     <Users className="w-6 h-6 text-green-600" />
//                   </div>
//                   <div className="font-medium text-gray-900 text-sm">Trusted</div>
//                   <div className="text-gray-600 text-xs">500+ Users</div>
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <div className="flex justify-center items-center bg-purple-100 mb-2 rounded-full w-12 h-12">
//                     <TrendingUp className="w-6 h-6 text-purple-600" />
//                   </div>
//                   <div className="font-medium text-gray-900 text-sm">Growth</div>
//                   <div className="text-gray-600 text-xs">Proven Results</div>
//                 </div>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Check, Star, CreditCard, Crown, Zap, Shield, Users, TrendingUp, Gift } from "lucide-react"
import { useAuth } from "@/lib/auth"

interface SubscriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onSubscribe: () => void
}

declare global {
  interface Window {
    Razorpay: any
  }
}

export function SubscriptionModal({ isOpen, onClose, onSubscribe }: SubscriptionModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("yearly")
  const [isProcessing, setIsProcessing] = useState(false)
  const { user, updateSubscription } = useAuth()

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
  const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID


  const plans = {
    monthly: {
      name: "Monthly Plan",
      price: 3500,
      duration: 30,
      savings: 0,
    },
    yearly: {
      name: "Yearly Plan",
      price: 36000,
      duration: 365,
      savings: 6000,
    },
  }

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  // const createRazorpayOrder = async (planData: any) => {
  //   try {
  //     const response = await fetch(`${API_BASE_URL}/razorpay/create-order`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         amount: planData.price,
  //         currency: "INR",
  //         planName: planData.name,
  //         userId: user?.id,
  //         mobileNumber: user?.mobileNumber || "9075063779", 
  //       }),
  //     })

  //     // console.log("Creating Razorpay order with response:", await response.json())

  //     if (!response.ok) {
  //       throw new Error("Failed to create order")
  //     }

  //     return await response.json()
  //   } catch (error) {
  //     console.error("Error creating Razorpay order:", error)
  //     throw error
  //   }
  // }
const createRazorpayOrder = async (planData: any) => {
  try {
    const token = localStorage.getItem("token"); // or from context/auth provider

    // const response = await fetch(`${API_BASE_URL}/razorpay/create-order`, {
    const response = await fetch(`${API_BASE_URL}/backend/api/razorpay/create-order`, {

      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, // 🔥 Add this line
      },
      body: JSON.stringify({
        amount: planData.price,
        currency: "INR",
        planName: planData.name,
        userId: user?.id,
        mobileNumber: user?.mobileNumber || "9075063779",
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create order");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    throw error;
  }
};

  // const verifyPayment = async (paymentData: any) => {

  //   console.log("Verifying payment with data:", paymentData)
  //   try {
  //     const response = await fetch(`${API_BASE_URL}/razorpay/verify-payment`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(paymentData),
  //     })

  //     if (!response.ok) {
  //       throw new Error("Payment verification failed")
  //     }

  //     return await response.json()
  //   } catch (error) {
  //     console.error("Error verifying payment:", error)
  //     throw error
  //   }
  // }
const verifyPayment = async (paymentData: any) => {
  console.log("Verifying payment with data:", paymentData);

  const token = localStorage.getItem("token"); // or get it from your auth context

  try {
    const response = await fetch(`${API_BASE_URL}/backend/api/razorpay/verify-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, // ✅ this is required
      },
      body: JSON.stringify(paymentData),
    });

    if (!response.ok) {
      throw new Error("Payment verification failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Error verifying payment:", error);
    throw error;
  }
};

  const handleSubscribe = async () => {
    if (!user) {
      alert("Please login to subscribe")
      return
    }

    setIsProcessing(true)

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay script")
      }

      const planData = plans[selectedPlan]

      // Create Razorpay order
      const orderData = await createRazorpayOrder(planData)

      console.log("Razorpay order created:", await orderData)

      const options = {
        key: RAZORPAY_KEY_ID, // Your Razorpay key ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Winsizer",
        description: `${planData.name} Subscription`,
        order_id: orderData.orderId,
        handler: async (response: any) => {
          try {
            // Verify payment on backend

            console.log("Payment response:", response)
            console.log("Verifying payment with order data:", orderData)
            const verificationResult = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planName: planData.name,
              planPrice: planData.price,
              userId: user.id,
            })

            console.log("Payment verification result:", await verificationResult)

            if ( await verificationResult.status == "success") {
              // Update user subscription in frontend
              updateSubscription(selectedPlan)

              // Show success message
              alert("Subscription activated successfully!")

              // Call success callback
              onSubscribe()
              onClose()
            } else {
              throw new Error("Payment verification failed")
            }
          } catch (error) {
            console.error("Payment verification error:", error)
            alert("Payment verification failed. Please contact support.")
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || "",
        },
        notes: {
          plan: planData.name,
          userId: user.id,
        },
        theme: {
          color: "#2563eb",
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
          },
        },
      }

      console.log("Razorpay options:", options  )

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Subscription error:", error)
      alert("Failed to initiate payment. Please try again.")
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="z-[9999] fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-md p-4">
      <div className="relative w-full max-w-5xl max-h-[95vh] overflow-y-auto">
        <Card className="bg-white shadow-2xl border-0 rounded-2xl overflow-hidden">
          {/* Enhanced Header */}
          <CardHeader className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 text-white">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
            <div className="top-0 right-0 absolute bg-white/10 rounded-full w-32 h-32 -translate-y-16 translate-x-16"></div>
            <div className="bottom-0 left-0 absolute bg-white/10 rounded-full w-24 h-24 -translate-x-12 translate-y-12"></div>

            <button
              onClick={onClose}
              className="top-6 right-6 absolute flex justify-center items-center bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 hover:scale-110 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="z-10 relative">
              <div className="flex items-center mb-4">
                <div className="flex justify-center items-center bg-white/20 mr-4 rounded-xl w-12 h-12">
                  <Crown className="w-6 h-6 text-yellow-300" />
                </div>
                <div>
                  <CardTitle className="font-bold text-3xl">Upgrade Your Plan</CardTitle>
                  <p className="text-blue-100 text-lg">Unlock premium features and grow your business</p>
                </div>
              </div>

              <div className="flex items-center space-x-6 mt-6">
                <div className="flex items-center text-blue-100">
                  <Shield className="mr-2 w-5 h-5" />
                  <span className="text-sm">Secure Payment</span>
                </div>
                <div className="flex items-center text-blue-100">
                  <Users className="mr-2 w-5 h-5" />
                  <span className="text-sm">500+ Happy Customers</span>
                </div>
                <div className="flex items-center text-blue-100">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  <span className="text-sm">Boost Your Sales</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8">
            {/* Benefits Banner */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 mb-8 p-6 border border-green-200 rounded-xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="flex justify-center items-center bg-green-100 mr-4 rounded-xl w-12 h-12">
                    <Gift className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Limited Time Offer!</h3>
                    <p className="text-green-700">Upgrade now and get 2 months free with yearly plan</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600 text-2xl">Save ₹6,000</div>
                  <div className="text-green-600 text-sm">+ Free Meta Ads</div>
                </div>
              </div>
            </div>

            {/* Plan Comparison */}
            <div className="gap-8 grid grid-cols-1 lg:grid-cols-2 mb-8">
              {/* Monthly Plan */}
              <Card
                className={`cursor-pointer transition-all duration-300 transform hover:scale-105 ${selectedPlan === "monthly"
                    ? "border-2 border-blue-500 shadow-xl ring-4 ring-blue-100"
                    : "border border-gray-200 hover:shadow-lg hover:border-gray-300"
                  }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                <CardContent className="relative p-6 text-center">
                  {selectedPlan === "monthly" && (
                    <div className="-top-3 left-1/2 absolute -translate-x-1/2 transform">
                      <div className="bg-blue-600 px-4 py-1 rounded-full font-medium text-white text-sm">Selected</div>
                    </div>
                  )}

                  <div className="mb-6">
                    <div className="flex justify-center items-center bg-blue-100 mx-auto mb-4 rounded-2xl w-16 h-16">
                      <Zap className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="mb-2 font-bold text-gray-900 text-2xl">Monthly Plan</h3>
                    <div className="mb-1 font-bold text-gray-900 text-4xl">₹3,500</div>
                    <p className="text-gray-600">per month</p>
                  </div>

                  <ul className="space-y-4 mb-6 text-left">
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">Unlimited product listings</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">GST invoice generator</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">Glass cutting calculator</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">Import support</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">Priority customer support</span>
                    </li>
                  </ul>

                  {selectedPlan === "monthly" && (
                    <div className="flex justify-center items-center bg-blue-600 mx-auto rounded-full w-8 h-8">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Yearly Plan */}
              <Card
                className={`cursor-pointer transition-all duration-300 transform hover:scale-105 relative ${selectedPlan === "yearly"
                    ? "border-2 border-green-500 shadow-xl ring-4 ring-green-100"
                    : "border border-gray-200 hover:shadow-lg hover:border-gray-300"
                  }`}
                onClick={() => setSelectedPlan("yearly")}
              >
                <div className="-top-4 left-1/2 absolute -translate-x-1/2 transform">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg px-6 py-2 rounded-full font-bold text-white text-sm">
                    🎉 MOST POPULAR
                  </div>
                </div>

                <CardContent className="relative p-6 text-center">
                  {selectedPlan === "yearly" && (
                    <div className="-top-3 left-1/2 absolute -translate-x-1/2 transform">
                      <div className="bg-green-600 px-4 py-1 rounded-full font-medium text-white text-sm">Selected</div>
                    </div>
                  )}

                  <div className="mb-6">
                    <div className="flex justify-center items-center bg-gradient-to-br from-green-100 to-emerald-100 mx-auto mb-4 rounded-2xl w-16 h-16">
                      <Crown className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="mb-2 font-bold text-gray-900 text-2xl">Yearly Plan</h3>
                    <div className="flex justify-center items-center mb-2">
                      <div className="font-bold text-gray-900 text-4xl">₹36,000</div>
                      <div className="ml-2">
                        <div className="text-gray-500 text-lg line-through">₹42,000</div>
                      </div>
                    </div>
                    <p className="text-gray-600">per year</p>
                    <div className="inline-flex items-center bg-green-100 mt-2 px-3 py-1 rounded-full font-medium text-green-800 text-sm">
                      <Star className="mr-1 w-4 h-4" />
                      Save ₹6,000
                    </div>
                  </div>

                  <ul className="space-y-4 mb-6 text-left">
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-green-100 mr-3 rounded-full w-5 h-5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm">Everything in Monthly Plan</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
                        <Star className="w-3 h-3 text-white" />
                      </div>
                      <span className="font-semibold text-blue-600 text-sm">Free Meta Ads (₹12,000 value)</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
                        <Star className="w-3 h-3 text-white" />
                      </div>
                      <span className="font-semibold text-blue-600 text-sm">Boosted listings</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
                        <Star className="w-3 h-3 text-white" />
                      </div>
                      <span className="font-semibold text-blue-600 text-sm">WhatsApp lead system</span>
                    </li>
                    <li className="flex items-center">
                      <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-purple-500 mr-3 rounded-full w-5 h-5">
                        <Star className="w-3 h-3 text-white" />
                      </div>
                      <span className="font-semibold text-blue-600 text-sm">Dedicated account manager</span>
                    </li>
                  </ul>

                  {selectedPlan === "yearly" && (
                    <div className="flex justify-center items-center bg-green-600 mx-auto rounded-full w-8 h-8">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <Button
                onClick={handleSubscribe}
                disabled={isProcessing}
                className={`w-full py-4 text-lg font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 ${selectedPlan === "yearly"
                    ? "bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800"
                    : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  } text-white disabled:opacity-50 disabled:transform-none`}
              >
                {isProcessing ? (
                  <div className="flex justify-center items-center">
                    <div className="mr-3 border-2 border-white border-t-transparent rounded-full w-6 h-6 animate-spin"></div>
                    Processing Payment...
                  </div>
                ) : (
                  <div className="flex justify-center items-center">
                    <CreditCard className="mr-3 w-6 h-6" />
                    Pay ₹{plans[selectedPlan].price.toLocaleString()} -{" "}
                    {selectedPlan === "monthly" ? "Monthly" : "Yearly"} Plan
                    {selectedPlan === "yearly" && (
                      <span className="bg-white/20 ml-2 px-2 py-1 rounded-full text-sm">Save ₹6,000</span>
                    )}
                  </div>
                )}
              </Button>

              <div className="space-y-2 text-center">
                <p className="flex justify-center items-center text-gray-600 text-sm">
                  <Shield className="mr-2 w-4 h-4 text-green-600" />
                  Secure payment powered by Razorpay • Cancel anytime
                </p>
                <p className="text-gray-500 text-xs">
                  30-day money-back guarantee • No hidden fees • Instant activation
                </p>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 pt-6 border-gray-200 border-t">
              <div className="gap-4 grid grid-cols-3 text-center">
                <div className="flex flex-col items-center">
                  <div className="flex justify-center items-center bg-blue-100 mb-2 rounded-full w-12 h-12">
                    <Shield className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="font-medium text-gray-900 text-sm">Secure</div>
                  <div className="text-gray-600 text-xs">SSL Encrypted</div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex justify-center items-center bg-green-100 mb-2 rounded-full w-12 h-12">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="font-medium text-gray-900 text-sm">Trusted</div>
                  <div className="text-gray-600 text-xs">500+ Users</div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex justify-center items-center bg-purple-100 mb-2 rounded-full w-12 h-12">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="font-medium text-gray-900 text-sm">Growth</div>
                  <div className="text-gray-600 text-xs">Proven Results</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
