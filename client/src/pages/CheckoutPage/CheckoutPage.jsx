import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchAddressesThunk,
  getCheckoutSummaryThunk,
  validateCouponThunk,
  setSelectedAddress,
  removeCoupon,
  addAddressThunk,
  deleteAddressThunk
} from "../../store";
import { useThunk } from "../../customHooks/useThunk";
import { Spinner, useToast, Skeleton, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton, useDisclosure } from "@chakra-ui/react";
import { FaMapMarkerAlt, FaCheck, FaTrash, FaTag } from "react-icons/fa";

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  const { userId } = useSelector((state) => state.user);
  const { addresses, selectedAddressId, appliedCoupon, summary, isLoading } = useSelector((state) => state.checkout);
  
  const [runFetchAddresses, _, addressesLoading] = useThunk(fetchAddressesThunk);
  const [runGetSummary, __, summaryLoading] = useThunk(getCheckoutSummaryThunk);
  const [runValidateCoupon, ___, couponLoading] = useThunk(validateCouponThunk);
  const [runAddAddress, ____, addAddressLoading] = useThunk(addAddressThunk);
  const [runDeleteAddress] = useThunk(deleteAddressThunk);

  const [couponCode, setCouponCode] = useState("");
  const [newAddress, setNewAddress] = useState({
    contactName: "",
    contactPhone: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    label: "home",
    isDefault: false
  });

  useEffect(() => {
    if (!userId) {
      toast({ title: "Login required", status: "error" });
      navigate("/");
      return;
    }
    runFetchAddresses();
    runGetSummary(appliedCoupon);
  }, [userId]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode) return;
    runValidateCoupon(couponCode)
      .then((data) => {
        toast({ title: "Coupon Applied", status: "success", duration: 2000 });
        runGetSummary(data.couponCode);
      })
      .catch((err) => {
        toast({ title: "Invalid Coupon", description: err.message, status: "error", duration: 4000 });
      });
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    setCouponCode("");
    runGetSummary(); // re-fetch without coupon
  };

  const handleSelectAddress = (id) => {
    dispatch(setSelectedAddress(id));
  };

  const handleDeleteAddress = (id) => {
    runDeleteAddress(id).then(() => {
      toast({ title: "Address removed", status: "info", duration: 2000 });
    });
  };

  const handleAddAddressSubmit = (e) => {
    e.preventDefault();
    // Validate phone and pincode loosely
    if (newAddress.contactPhone.length < 10) {
      toast({ title: "Invalid phone", status: "error" });
      return;
    }
    if (newAddress.pincode.length < 6) {
      toast({ title: "Invalid pincode", status: "error" });
      return;
    }

    const payload = {
      ...newAddress,
      location: {
        type: "Point",
        coordinates: [77.2090, 28.6139] // Mock coordinates for Delhi (could use geocoding API in real app)
      }
    };

    runAddAddress(payload)
      .then(() => {
        toast({ title: "Address added", status: "success", duration: 2000 });
        onClose();
        setNewAddress({ contactName: "", contactPhone: "", addressLine: "", landmark: "", city: "", state: "", pincode: "", label: "home", isDefault: false });
      })
      .catch(err => toast({ title: "Failed to add address", description: err.message, status: "error" }));
  };

  const handlePlaceOrder = () => {
    if (!selectedAddressId) {
      toast({ title: "Please select a delivery address", status: "error", duration: 3000 });
      return;
    }
    toast({ title: "Proceeding to Payment", description: "Razorpay integration coming next phase.", status: "info", duration: 4000 });
  };

  if (summaryLoading && summary.items.length === 0) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Skeleton height="40px" width="200px" mb="8" />
        <Skeleton height="300px" mb="4" />
        <Skeleton height="200px" />
      </main>
    );
  }

  if (summary.items.length === 0) {
    return (
      <main className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">Nothing to checkout!</h2>
        <Link to="/explore/order/delivery" className="bg-red-500 text-white font-medium px-8 py-3 rounded-full hover:bg-red-600">
          Go back to menu
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column */}
          <section className="flex-grow flex flex-col gap-6">
            
            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Select Delivery Address</h2>
                <button onClick={onOpen} className="text-red-500 font-semibold hover:text-red-600 transition">
                  + Add New Address
                </button>
              </div>

              {addressesLoading && addresses.length === 0 ? <Spinner /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.length === 0 ? (
                    <div className="col-span-full p-4 border border-dashed border-red-300 bg-red-50 text-red-500 rounded-xl text-center">
                      No saved addresses found. Please add a new delivery address.
                    </div>
                  ) : (
                    addresses.map(addr => (
                      <div 
                        key={addr._id}
                        onClick={() => handleSelectAddress(addr._id)}
                        className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedAddressId === addr._id ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300'
                        }`}
                      >
                        {selectedAddressId === addr._id && (
                          <div className="absolute top-4 right-4 text-red-500">
                            <FaCheck />
                          </div>
                        )}
                        <div className="flex items-center gap-2 mb-2">
                          <FaMapMarkerAlt className={selectedAddressId === addr._id ? 'text-red-500' : 'text-gray-400'} />
                          <span className="font-bold text-gray-800 uppercase text-xs tracking-wider">{addr.label}</span>
                          {addr.isDefault && <span className="text-[10px] bg-gray-200 px-2 py-0.5 rounded-sm">DEFAULT</span>}
                        </div>
                        <p className="font-semibold text-gray-900">{addr.contactName}</p>
                        <p className="text-gray-600 text-sm">{addr.addressLine}, {addr.landmark && `${addr.landmark},`} {addr.city}</p>
                        <p className="text-gray-600 text-sm">Phone: {addr.contactPhone}</p>
                        
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteAddress(addr._id); }}
                          className="absolute bottom-4 right-4 text-gray-400 hover:text-red-500"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Coupons */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FaTag className="text-red-500" /> Apply Coupon
              </h2>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-4 border border-green-200 bg-green-50 rounded-xl">
                  <div>
                    <p className="text-green-700 font-bold uppercase">{appliedCoupon}</p>
                    <p className="text-green-600 text-sm">Coupon applied successfully. You saved ₹{summary.couponDiscount}!</p>
                  </div>
                  <button onClick={handleRemoveCoupon} className="text-red-500 font-medium hover:underline text-sm">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-4">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-grow border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-red-500 uppercase"
                  />
                  <button 
                    type="submit"
                    disabled={couponLoading || !couponCode}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3 rounded-lg disabled:opacity-50"
                  >
                    {couponLoading ? <Spinner size="sm" /> : "Apply"}
                  </button>
                </form>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 opacity-75">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Method</h2>
              <div className="p-4 border-2 border-gray-800 bg-gray-50 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full border-[5px] border-gray-800"></div>
                  <span className="font-semibold text-gray-800">Razorpay (Cards, UPI, NetBanking)</span>
                </div>
                <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">COMING SOON</span>
              </div>
            </div>

          </section>

          {/* Right Column - Summary */}
          <section className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Order Summary</h2>
              
              <div className="flex flex-col gap-3 mb-6 max-h-[300px] overflow-y-auto">
                {summary.items.map(item => (
                  <div key={item._id} className="flex justify-between text-sm">
                    <span className="text-gray-600 flex-grow pr-2 truncate">{item.name} x {item.quantity}</span>
                    <span className="font-medium text-gray-800">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 text-gray-600 mb-6 border-t pt-4">
                <div className="flex justify-between">
                  <span>Item Total</span>
                  <span className="font-medium text-gray-800">₹{summary.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-medium text-gray-800">₹{summary.deliveryFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (5%)</span>
                  <span className="font-medium text-gray-800">₹{summary.taxes}</span>
                </div>
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-₹{summary.couponDiscount}</span>
                  </div>
                )}
                
                <div className="h-[1px] bg-gray-200 my-2"></div>
                
                <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                  <span>Grand Total</span>
                  <span>₹{summary.grandTotal}</span>
                </div>
                
                <div className="mt-2 bg-green-50 text-green-700 text-sm font-medium p-3 rounded-lg flex items-center justify-center">
                  Estimated Delivery in {summary.estimatedDeliveryTime} mins
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={!selectedAddressId}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold text-lg py-4 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:hover:bg-red-500 cursor-pointer"
              >
                Proceed to Pay
              </button>
            </div>
          </section>
          
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add New Address</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <form onSubmit={handleAddAddressSubmit} className="flex flex-col gap-4">
              <div className="flex gap-4">
                <input required placeholder="Name" value={newAddress.contactName} onChange={e => setNewAddress({...newAddress, contactName: e.target.value})} className="border p-3 rounded-md w-1/2" />
                <input required placeholder="Phone" value={newAddress.contactPhone} onChange={e => setNewAddress({...newAddress, contactPhone: e.target.value})} className="border p-3 rounded-md w-1/2" />
              </div>
              <input required placeholder="Address Line (House No, Building)" value={newAddress.addressLine} onChange={e => setNewAddress({...newAddress, addressLine: e.target.value})} className="border p-3 rounded-md w-full" />
              <input placeholder="Landmark (Optional)" value={newAddress.landmark} onChange={e => setNewAddress({...newAddress, landmark: e.target.value})} className="border p-3 rounded-md w-full" />
              <div className="flex gap-4">
                <input required placeholder="City" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} className="border p-3 rounded-md w-1/3" />
                <input required placeholder="State" value={newAddress.state} onChange={e => setNewAddress({...newAddress, state: e.target.value})} className="border p-3 rounded-md w-1/3" />
                <input required placeholder="Pincode" value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} className="border p-3 rounded-md w-1/3" />
              </div>
              <div className="flex justify-between items-center mt-4">
                <div className="flex gap-4">
                  {['home', 'work', 'other'].map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer capitalize">
                      <input type="radio" name="label" checked={newAddress.label === type} onChange={() => setNewAddress({...newAddress, label: type})} />
                      {type}
                    </label>
                  ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input type="checkbox" checked={newAddress.isDefault} onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})} />
                  Set as Default
                </label>
              </div>
              <button type="submit" disabled={addAddressLoading} className="bg-red-500 text-white font-bold p-3 rounded-lg mt-4 w-full">
                {addAddressLoading ? <Spinner size="sm" /> : "Save Address"}
              </button>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>

    </main>
  );
};

export default CheckoutPage;
