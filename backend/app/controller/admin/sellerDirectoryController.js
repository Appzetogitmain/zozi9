import handleResponse from "../../utils/helper.js";
import getPagination from "../../utils/pagination.js";
import {
  deleteSellerById,
  getActiveSellersData,
  getSellerLocationsData,
  getSellerOptions,
  toggleSellerStatusById,
} from "../../services/admin/sellerDirectoryService.js";

export const getSellerLocations = async (req, res) => {
  try {
    const {
      q = "",
      category = "all",
      city = "all",
      lifecycle = "all",
      mapLimit: rawMapLimit = "500",
      sort = "orders_desc",
    } = req.query;

    const { page, limit, skip } = getPagination(req, {
      defaultLimit: 25,
      maxLimit: 100,
    });

    const data = await getSellerLocationsData({
      q,
      category,
      city,
      lifecycle,
      mapLimit: rawMapLimit,
      sort,
      page,
      limit,
      skip,
    });

    return handleResponse(res, 200, "Seller locations fetched successfully", data);
  } catch (error) {
    return handleResponse(res, 500, error.message);
  }
};

export const getActiveSellers = async (req, res) => {
  try {
    const { q = "", category = "all", status = "all", sort = "recent" } = req.query;
    const { page, limit, skip } = getPagination(req, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    const data = await getActiveSellersData({
      q,
      category,
      status,
      sort,
      page,
      limit,
      skip,
    });

    return handleResponse(res, 200, "Active sellers fetched successfully", data);
  } catch (error) {
    return handleResponse(res, 500, error.message);
  }
};

export const toggleSellerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await toggleSellerStatusById(id);

    if (!result) {
      return handleResponse(res, 404, "Seller not found");
    }

    return handleResponse(
      res,
      200,
      `Seller ${result.isActive ? "activated" : "deactivated"} successfully`,
      result,
    );
  } catch (error) {
    if (error.name === "CastError") {
      return handleResponse(res, 400, "Invalid seller ID");
    }
    return handleResponse(res, 500, error.message);
  }
};

export const deleteSeller = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteSellerById(id);

    if (!result) {
      return handleResponse(res, 404, "Seller not found");
    }

    return handleResponse(res, 200, "Seller deleted successfully", result);
  } catch (error) {
    if (error.name === "CastError") {
      return handleResponse(res, 400, "Invalid seller ID");
    }
    return handleResponse(res, 500, error.message);
  }
};

export const getSellers = async (req, res) => {
  try {
    const sellers = await getSellerOptions();
    return handleResponse(res, 200, "Sellers fetched", sellers);
  } catch (error) {
    return handleResponse(res, 500, error.message);
  }
};
