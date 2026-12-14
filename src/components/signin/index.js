import React, { useState } from "react";
import { useHistory } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import LoginForm from "./loginForm";
import { SET_USER, SET_THEME } from "../../redux/actions";
import { toast } from "react-toastify";

const URL = process.env.REACT_APP_SERVER_URL;

const SignIn = () => {
  const [credentialError, setCredentialError] = useState({
    user: null,
    password: null,
  });
  const [authError, setAuthError] = useState(null);
  const [loginDisabled, setLoginDisabled] = useState(false);

  const history = useHistory();
  const dispatch = useDispatch();

  const handleSubmit = async (data) => {
    setAuthError(null);
    try {
      setLoginDisabled(true);
      const login = await axios.post(`${URL}/user/login-user`, data);
      setCredentialError({ user: null, password: null });
      dispatch({ type: SET_USER, payload: login.data.user });
      dispatch({ type: SET_THEME, payload: "default" });
      toast.success("ورود با موفقیت انجام شد.");
      history.push("/home");
    } catch (err) {
      const responseData = err.response && err.response.data;
      setCredentialError({
        user:
          responseData && responseData.user === "Incorrect username/email"
            ? "ایمیل یا نام کاربری نادرست است."
            : responseData && responseData.user,
        password:
          responseData && responseData.password === "Incorrect password"
            ? "گذرواژه نادرست است."
            : responseData && responseData.password,
      });
      setAuthError("ورود انجام نشد. اطلاعات واردشده را بررسی کنید.");
    } finally {
      setLoginDisabled(false);
    }
  };

  const clearLoginErrors = () => {
    setCredentialError({ user: null, password: null });
    setAuthError(null);
  };

  return (
    <LoginForm
      onSubmit={handleSubmit}
      credentialError={credentialError}
      authError={authError}
      onFieldChange={clearLoginErrors}
      loginDisabled={loginDisabled}
    />
  );
};

export default SignIn;
