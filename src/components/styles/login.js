import styled, { keyframes } from "styled-components";

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;
export const LoginPage = styled.main`
  box-sizing: border-box;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  background: #071a33;
  color: #f5f8ff;
  font-family: Tahoma, Arial, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  direction: rtl;

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  @media (prefers-color-scheme: dark) {
    background: #050d1c;
    color: #f5f8ff;
  }

  @media (max-width: 480px) {
    padding: 20px 14px;
  }
`;

export const LoginCard = styled.section`
  width: 100%;
  max-width: 400px;
  padding: 36px;
  border: 1px solid #29476b;
  border-radius: 18px;
  background: #0d2545;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);

  @media (prefers-color-scheme: dark) {
    border-color: #1e385b;
    background: #0a1830;
    box-shadow: 0 20px 52px rgba(0, 0, 0, 0.48);
  }

  @media (max-width: 480px) {
    padding: 28px 22px;
  }
`;

export const FormHeading = styled.h1`
  margin: 0;
  color: inherit;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.03em;
`;

export const FormSubtitle = styled.p`
  margin: 8px 0 28px;
  color: #c1d0e3;
  font-size: 15px;
  line-height: 1.5;

  @media (prefers-color-scheme: dark) {
    color: #bdc5d2;
  }
`;

export const Form = styled.form`
  margin: 0;
`;

export const FieldGroup = styled.div`
  margin-bottom: 20px;
`;

export const FloatingField = styled.div`
  position: relative;

  input {
    display: block;
    width: 100%;
    height: 58px;
    padding: 20px 14px 7px;
    border: 1px solid #6481a4;
    border-radius: 10px;
    outline: none;
    background: #102d50;
    color: #f5f8ff;
    font: inherit;
    font-size: 16px;
    text-align: inherit;
    transition: border-color 120ms ease, box-shadow 120ms ease;
  }

  input::placeholder {
    color: transparent;
  }

  input#login-password {
    padding-left: 58px;
  }

  input:focus {
    border-color: #8ab4ff;
    box-shadow: 0 0 0 3px rgba(138, 180, 255, 0.24);
  }

  input[aria-invalid="true"] {
    border-color: #fda29b;
  }

  input[aria-invalid="true"]:focus {
    box-shadow: 0 0 0 3px rgba(253, 162, 155, 0.2);
  }

  label {
    position: absolute;
    top: 18px;
    right: 14px;
    color: #c1d0e3;
    font-size: 15px;
    line-height: 1.4;
    pointer-events: none;
    transform-origin: right top;
    transition: transform 120ms ease, color 120ms ease, font-size 120ms ease;
  }

  input:focus + label,
  input:not(:placeholder-shown) + label {
    color: #a6c5ff;
    font-size: 12px;
    transform: translateY(-9px);
  }

  input[aria-invalid="true"] + label {
    color: #fda29b;
  }

  @media (prefers-color-scheme: dark) {
    input {
      border-color: #527094;
      background: #09172b;
      color: #f5f8ff;
    }

    input:focus {
      border-color: #a6c5ff;
      box-shadow: 0 0 0 3px rgba(166, 197, 255, 0.24);
    }

    label {
      color: #c1d0e3;
    }

    input:focus + label,
    input:not(:placeholder-shown) + label {
      color: #c0d7ff;
    }

    input[aria-invalid="true"] {
      border-color: #fda29b;
    }

    input[aria-invalid="true"] + label {
      color: #fda29b;
    }
  }
`;

export const PasswordToggle = styled.button`
  position: absolute;
  top: 50%;
  left: 12px;
  padding: 6px 4px;
  border: 0;
  border-radius: 5px;
  outline: none;
  background: transparent;
  color: #a6c5ff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transform: translateY(-50%);

  &:focus-visible {
    outline: 3px solid rgba(166, 197, 255, 0.5);
  }

  @media (prefers-color-scheme: dark) {
    &:focus-visible {
      outline-color: rgba(192, 215, 255, 0.6);
    }
  }
`;

export const FieldError = styled.p`
  margin: 7px 2px 0;
  color: #fda29b;
  font-size: 13px;
  line-height: 1.4;

  @media (prefers-color-scheme: dark) {
    color: #fda29b;
  }
`;

export const StatusMessage = styled.p`
  margin: 0 0 18px;
  padding: 11px 13px;
  border: 1px solid ${(props) => (props.$error ? "#7a271a" : "#344c78")};
  border-radius: 9px;
  background: ${(props) => (props.$error ? "#3a1c1b" : "#1d2b45")};
  color: ${(props) => (props.$error ? "#fda29b" : "#b2ccff")};
  font-size: 14px;
  line-height: 1.45;

  @media (prefers-color-scheme: dark) {
    border-color: ${(props) => (props.$error ? "#8f3329" : "#3c5a85")};
    background: ${(props) => (props.$error ? "#301918" : "#14243e")};
    color: ${(props) => (props.$error ? "#ffb4ad" : "#c0d7ff")};
  }
`;

export const LoginButton = styled.button`
  display: flex;
  width: 100%;
  min-height: 50px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 6px;
  padding: 12px 16px;
  border: 1px solid #2563eb;
  border-radius: 10px;
  outline: none;
  background: #2563eb;
  color: #ffffff;
  font: inherit;
  font-size: 16px;
  font-weight: 650;
  cursor: pointer;
  transition: background 120ms ease, box-shadow 120ms ease;

  &:hover:not(:disabled) {
    background: #1d4ed8;
  }

  &:focus-visible {
    box-shadow: 0 0 0 4px rgba(138, 180, 255, 0.45);
  }

  &:disabled {
    border-color: #526783;
    background: #526783;
    cursor: not-allowed;
  }

  .login-spinner {
    width: 17px;
    height: 17px;
    border: 2px solid rgba(255, 255, 255, 0.45);
    border-top-color: #ffffff;
    border-radius: 50%;
    animation: ${spin} 700ms linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .login-spinner {
      animation-duration: 1400ms;
    }
  }
`;
