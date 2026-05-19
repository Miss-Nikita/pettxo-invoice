import axios from "axios";

function PayButton() {
  const handlePayment = async () => {
    try {
      // ==========================================
      // CREATE ORDER
      // ==========================================

      const response = await axios.post(
        "http://localhost:5000/api/payments/create-order",

        {
          booking_id: "BK1001",

          amount: 5000,
        },
      );

      const order = response.data.order;

      // ==========================================
      // RAZORPAY OPTIONS
      // ==========================================

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY,

        amount: order.amount,

        currency: order.currency,

        name: "PETTXO",

        description: "Booking Payment",

        order_id: order.id,

        handler: function (response) {
          console.log("PAYMENT SUCCESS", response);

          console.log(response);

          alert("Payment Successful");
        },

        prefill: {
          name: "Nikita",

          email: "nikitabisen770@gmail.com",

          contact: "7697858341",
        },

        theme: {
          color: "#F75927",
        },
      };

      // ==========================================
      // OPEN CHECKOUT
      // ==========================================

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (error) {
      console.log("PAYMENT ERROR:", error);
    }
  };

  return <button onClick={handlePayment}>Pay Now</button>;
}

export default PayButton;
