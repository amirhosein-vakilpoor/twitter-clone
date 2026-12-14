import React, { useState } from "react";
import { Field, reduxForm } from "redux-form";
import {
  FieldError,
  FieldGroup,
  FloatingField,
  Form,
  FormHeading,
  FormSubtitle,
  LoginButton,
  LoginCard,
  LoginPage,
  PasswordToggle,
  StatusMessage,
} from "../styles/login";

const validate = (data) => {
  const errors = {};
  if (!data.user || !data.user.trim())
    errors.user = "ایمیل یا نام کاربری را وارد کنید.";
  if (!data.password) errors.password = "گذرواژه را وارد کنید.";
  else if (data.password.length < 8)
    errors.password = "گذرواژه باید حداقل ۸ نویسه باشد.";
  return errors;
};

const Input = ({
  input,
  meta: { touched, error },
  id,
  label,
  autoFocus,
  autoComplete,
  serverError,
  onValueChange,
  passwordVisible,
  onTogglePassword,
}) => {
  const message = (touched && error) || serverError;
  const errorId = `${id}-error`;

  return (
    <React.Fragment>
      <FloatingField>
        <input
          {...input}
          id={id}
          type={
            id === "login-password"
              ? passwordVisible
                ? "text"
                : "password"
              : "text"
          }
          placeholder=" "
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-invalid={Boolean(message)}
          aria-describedby={message ? errorId : undefined}
          onChange={(event) => {
            input.onChange(event);
            onValueChange();
          }}
        />
        <label htmlFor={id}>{label}</label>
        {id === "login-password" && (
          <PasswordToggle
            type="button"
            onClick={onTogglePassword}
            aria-label={
              passwordVisible ? "پنهان کردن گذرواژه" : "نمایش گذرواژه"
            }
            aria-pressed={passwordVisible}
          >
            {passwordVisible ? "پنهان" : "نمایش"}
          </PasswordToggle>
        )}
      </FloatingField>
      {message && (
        <FieldError id={errorId} role="alert">
          {message}
        </FieldError>
      )}
    </React.Fragment>
  );
};

const LoginForm = (props) => {
  const {
    credentialError,
    loginDisabled,
    authError,
    onFieldChange,
    handleSubmit,
    valid,
    submitting,
  } = props;
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <LoginPage lang="fa" dir="rtl">
      <LoginCard>
        <FormHeading>خوش برگشتید</FormHeading>
        <FormSubtitle>برای ادامه به حساب کاربری خود وارد شوید.</FormSubtitle>

        {authError && (
          <StatusMessage role="alert" $error>
            {authError}
          </StatusMessage>
        )}

        <Form onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field
              type="text"
              name="user"
              component={Input}
              id="login-user"
              label="ایمیل یا نام کاربری"
              autoComplete="username"
              autoFocus
              serverError={credentialError.user}
              onValueChange={onFieldChange}
            />
          </FieldGroup>
          <FieldGroup>
            <Field
              type="password"
              name="password"
              component={Input}
              id="login-password"
              label="گذرواژه"
              autoComplete="current-password"
              serverError={credentialError.password}
              onValueChange={onFieldChange}
              passwordVisible={passwordVisible}
              onTogglePassword={() => setPasswordVisible((visible) => !visible)}
            />
          </FieldGroup>

          <LoginButton
            type="submit"
            disabled={!valid || loginDisabled || submitting}
            aria-busy={loginDisabled || submitting}
          >
            {(loginDisabled || submitting) && (
              <span className="login-spinner" aria-hidden="true" />
            )}
            {loginDisabled || submitting ? "در حال ورود..." : "ورود"}
          </LoginButton>
        </Form>
      </LoginCard>
    </LoginPage>
  );
};

export default reduxForm({
  form: "login",
  validate,
})(LoginForm);
