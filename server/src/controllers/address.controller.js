const { Address, Customer } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// Helper
const getCustomer = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw ApiError.notFound('Customer profile not found');
  return customer;
};

/**
 * GET /api/v1/address
 * Fetch all addresses for the authenticated customer
 */
const getAddresses = asyncHandler(async (req, res) => {
  const customer = await getCustomer(req.user._id);
  
  const addresses = await Address.find({ customerId: customer._id }).sort({ isDefault: -1, createdAt: -1 });
  
  return res.status(200).json(new ApiResponse(200, addresses, 'Addresses fetched successfully.'));
});

/**
 * POST /api/v1/address
 * Add a new address
 */
const createAddress = asyncHandler(async (req, res) => {
  const customer = await getCustomer(req.user._id);
  const { contactName, contactPhone, addressLine, landmark, city, state, pincode, location, label, isDefault } = req.body;

  if (!addressLine || !city || !state || !pincode || !location?.coordinates) {
    throw ApiError.badRequest('Address line, city, state, pincode and coordinates are required.');
  }

  // Check how many addresses exist
  const existingCount = await Address.countDocuments({ customerId: customer._id });
  const shouldBeDefault = existingCount === 0 || isDefault;

  // If this should be default, unset others
  if (shouldBeDefault && existingCount > 0) {
    await Address.updateMany({ customerId: customer._id }, { isDefault: false });
  }

  const address = await Address.create({
    customerId: customer._id,
    contactName: contactName || req.user.name,
    contactPhone: contactPhone || req.user.phone,
    addressLine,
    landmark,
    city,
    state,
    pincode,
    location, // { type: 'Point', coordinates: [lng, lat] }
    label: label || 'home',
    isDefault: shouldBeDefault
  });

  return res.status(201).json(new ApiResponse(201, address, 'Address added successfully.'));
});

/**
 * PATCH /api/v1/address/:id
 * Update an address
 */
const updateAddress = asyncHandler(async (req, res) => {
  const customer = await getCustomer(req.user._id);
  const { id } = req.params;

  const address = await Address.findOne({ _id: id, customerId: customer._id });
  if (!address) throw ApiError.notFound('Address not found.');

  const updates = req.body;
  
  if (updates.isDefault === true && !address.isDefault) {
    // Unset others
    await Address.updateMany({ customerId: customer._id, _id: { $ne: id } }, { isDefault: false });
  } else if (updates.isDefault === false && address.isDefault) {
    // Cannot unset default unless setting another one
    throw ApiError.badRequest('Cannot unset default address directly. Set another address as default instead.');
  }

  Object.assign(address, updates);
  await address.save();

  return res.status(200).json(new ApiResponse(200, address, 'Address updated successfully.'));
});

/**
 * DELETE /api/v1/address/:id
 * Delete an address
 */
const deleteAddress = asyncHandler(async (req, res) => {
  const customer = await getCustomer(req.user._id);
  const { id } = req.params;

  const address = await Address.findOneAndDelete({ _id: id, customerId: customer._id });
  if (!address) throw ApiError.notFound('Address not found.');

  // If it was default, make the most recent address default
  if (address.isDefault) {
    const latestAddress = await Address.findOne({ customerId: customer._id }).sort({ createdAt: -1 });
    if (latestAddress) {
      latestAddress.isDefault = true;
      await latestAddress.save();
    }
  }

  return res.status(200).json(new ApiResponse(200, null, 'Address deleted successfully.'));
});

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress
};
