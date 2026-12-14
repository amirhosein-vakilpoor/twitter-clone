import React from "react";
import { Field, reduxForm } from "redux-form";
import { Form, Button, Error } from "../styles/signin";

const validate = (data) => {
  const errors = {};
  if (!data.firstname) errors.firstname = "نام را وارد کنید.";
  if (!data.lastname) errors.lastname = "نام خانوادگی را وارد کنید.";
  if (!data.username) errors.username = "نام کاربری را وارد کنید.";
  if (!data.email) errors.email = "ایمیل را وارد کنید.";
  if (!data.dob) errors.dob = "تاریخ تولد را وارد کنید.";
  if (!data.password) errors.password = "گذرواژه را وارد کنید.";
  else if (data.password.length < 8)
    errors.password = "گذرواژه باید حداقل ۸ نویسه باشد.";
  else if (data.password !== data.confirmPassword)
    errors.confirmPassword = "گذرواژه‌ها یکسان نیستند.";

  return errors;
};

const Input = ({ input, type, placeholder, meta: { touched, error } }) => (
  <React.Fragment>
    <input {...input} type={type} placeholder={placeholder} />
    {touched && error && <Error>{error}</Error>}
  </React.Fragment>
);

let SignupForm = (props) => {
  const { userError, loginDisabled } = props;
  return (
    <form onSubmit={props.handleSubmit} lang="fa" dir="rtl">
      <Form twoField>
        <div>
          <Field
            type="text"
            name="firstname"
            component={Input}
            placeholder="نام"
          />
        </div>
        <div>
          <Field
            type="text"
            name="lastname"
            component={Input}
            placeholder="نام خانوادگی"
          />
          {/* {credentialError.password && (
            <Error>{credentialError.password}</Error>
          )} */}
        </div>
      </Form>
      <Form twoField>
        <div>
          <Field
            type="text"
            name="username"
            component={Input}
            placeholder="نام کاربری"
          />
          {userError.username && <Error>{userError.username}</Error>}
        </div>
        <div>
          <Field
            type="email"
            name="email"
            component={Input}
            placeholder="ایمیل"
          />
          {userError.email && <Error>{userError.email}</Error>}
        </div>
      </Form>
      <Form twoField>
        <div>
          <Field
            type="password"
            name="password"
            component={Input}
            placeholder="گذرواژه"
          />
        </div>
        <div>
          <Field
            type="password"
            name="confirmPassword"
            component={Input}
            placeholder="تکرار گذرواژه"
          />
        </div>
      </Form>
      <Form single>
        <div>
          <Field
            type="date"
            name="dob"
            component={Input}
            placeholder="تاریخ تولد"
          />
        </div>
      </Form>
      <Button
        type="submit"
        bg="rgb(255,255,255)"
        color="rgb(29, 161, 242)"
        hovbg="rgba(29,161,242,0.1)"
        disabled={loginDisabled}
      >
        ساخت حساب کاربری
      </Button>
    </form>
  );
};

SignupForm = reduxForm({
  form: "signup",
  validate,
})(SignupForm);

export default SignupForm;
