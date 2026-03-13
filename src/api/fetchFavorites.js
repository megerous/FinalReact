import axios from "axios";

export const fetchFavorites = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("User not authenticated");
  }

  try {
    const res = await axios.get("https://warrior.ge/api/favorites", {
      headers: { Authorization: `Bearer ${token}` },
    });

    return Array.isArray(res.data) ? res.data : res.data?.data || [];
  } catch (err) {
    console.error(
      "Error fetching favorites:",
      err.response?.data || err.message,
    );

    throw err;
  }
};
