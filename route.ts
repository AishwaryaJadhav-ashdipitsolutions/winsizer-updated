import { type NextRequest, NextResponse } from "next/server"
import Razorpay from "razorpay"

const razorpay = new Razorpay({
  key_id: "rzp_test_7HDfuLmdQgj3hr" ,
  key_secret: "u2FFKKnDSYU6y3U8ltMF300V",
})



export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { amount, currency = "INR", planName, userId } = body

    if (!amount || !planName || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const options = {
      amount: amount * 100,
      currency,
      receipt: `receipt_${userId}_${Date.now()}`,
      notes: {
        planName,
        userId,
        mobileNumber: "9075063779"  // ✅ Now it’s valid!
      }
    }

    console.log("Creating Razorpay order with options:", options)

    const order = await razorpay.orders.create(options)

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    })
  } catch (error) {
    console.error("Error creating Razorpay order:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
