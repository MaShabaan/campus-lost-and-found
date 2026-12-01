const handleSubmit = async (e) => {
  e.preventDefault();

  if (formData.password.length < 6) {
    setError("Password must be at least 6 characters");
    return;
  }

  if (
    !formData.email.includes("@") ||
    !formData.email.split("@")[1].includes(".")
  ) {
    setError("Please enter a valid email address");
    return;
  }

  try {
    const res = await axios.post(
      "http://localhost:5000/api/auth/register",
      formData
    );

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data));
    navigate("/profile");
  } catch (err) {
    setError(err.response?.data?.message || "Something went wrong");
  }
};