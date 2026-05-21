import * as Form from "@radix-ui/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLoginUser } from "@/controllers/API/queries/auth";
import { CustomLink } from "@/customization/components/custom-link";
import { useSanitizeRedirectUrl } from "@/hooks/use-sanitize-redirect-url";
import InputComponent from "../../components/core/parameterRenderComponent/components/inputComponent";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { CONTROL_LOGIN_STATE, IS_AUTO_LOGIN } from "../../constants/constants";
import { AuthContext } from "../../contexts/authContext";
import useAlertStore from "../../stores/alertStore";
import type { LoginType } from "../../types/api";
import type {
  inputHandlerEventType,
  loginInputStateType,
} from "../../types/components";

export default function LoginPage(): JSX.Element {
  const [inputState, setInputState] =
    useState<loginInputStateType>(CONTROL_LOGIN_STATE);

  const { password, username } = inputState;

  useSanitizeRedirectUrl();

  const { t } = useTranslation();
  const { login, clearAuthSession } = useContext(AuthContext);
  const setErrorData = useAlertStore((state) => state.setErrorData);

  function handleInput({
    target: { name, value },
  }: inputHandlerEventType): void {
    setInputState((prev) => ({ ...prev, [name]: value }));
  }

  const { mutate } = useLoginUser();
  const queryClient = useQueryClient();

  function signIn() {
    const user: LoginType = {
      username: username.trim(),
      password: password.trim(),
    };

    mutate(user, {
      onSuccess: (data) => {
        clearAuthSession();
        login(data.access_token, "login", data.refresh_token);
        queryClient.clear();
      },
      onError: (error) => {
        setErrorData({
          title: t("errors.signin"),
          list: [error["response"]["data"]["detail"]],
        });
      },
    });
  }

  return (
    <Form.Root
      onSubmit={(event) => {
        if (password === "") {
          event.preventDefault();
          return;
        }
        signIn();
        const _data = Object.fromEntries(new FormData(event.currentTarget));
        event.preventDefault();
      }}
      className="h-screen w-full"
    >
      {/* Pure white background with ambient blue glow */}
      <div
        className="relative flex h-full w-full overflow-hidden"
        style={{ background: "#ffffff" }}
      >
        {/* Ambient glow orb — top left */}
        <div
          className="pointer-events-none absolute glow-breathe"
          style={{
            top: "-12%",
            left: "-8%",
            width: "55%",
            height: "70%",
            background:
              "radial-gradient(ellipse at center, rgba(96,177,255,0.18) 0%, rgba(49,154,255,0.08) 40%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />
        {/* Secondary glow — bottom right, subtler */}
        <div
          className="pointer-events-none absolute"
          style={{
            bottom: "-18%",
            right: "-8%",
            width: "45%",
            height: "55%",
            background:
              "radial-gradient(ellipse at center, rgba(96,177,255,0.10) 0%, transparent 65%)",
            filter: "blur(50px)",
          }}
        />

        {/* Left — brand panel (hidden on mobile) */}
        <div
          className="relative hidden flex-col items-start justify-end lg:flex lg:w-1/2"
          style={{ padding: "6rem" }}
        >
          {/* DMIT wordmark */}
          <div className="mb-auto pt-2">
            <span
              className="text-2xl font-black tracking-widest"
              style={{
                background: "linear-gradient(90deg, #60B1FF, #319AFF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "0.25em",
                fontFamily: "'Fustat', sans-serif",
              }}
            >
              DMIT
            </span>
          </div>

          {/* Tagline at bottom */}
          <div>
            <h1
              className="display-heading mb-4 text-5xl"
              style={{ lineHeight: 1.1 }}
            >
              Build intelligent<br />
              <span
                style={{
                  background: "linear-gradient(90deg, #60B1FF 0%, #319AFF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                agent workflows
              </span>
            </h1>
            <p
              className="text-body-muted"
              style={{ fontSize: "1rem", maxWidth: "380px" }}
            >
              Design, orchestrate and deploy AI-powered automation — visually.
            </p>
          </div>
        </div>

        {/* Vertical divider line (desktop only) */}
        <div
          className="hidden lg:block"
          style={{
            width: "1px",
            background:
              "linear-gradient(to bottom, transparent, rgba(0,132,255,0.15), transparent)",
            margin: "4rem 0",
          }}
        />

        {/* Right — sign-in form */}
        <div
          className="flex w-full flex-col items-center justify-center lg:w-1/2"
          style={{ padding: "2rem" }}
        >
          {/* Mobile logo */}
          <div className="mb-10 lg:hidden">
            <span
              className="text-2xl font-black tracking-widest"
              style={{
                background: "linear-gradient(90deg, #60B1FF, #319AFF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "0.25em",
                fontFamily: "'Fustat', sans-serif",
              }}
            >
              DMIT
            </span>
          </div>

          <div className="w-full max-w-sm">
            {/* Glass form panel */}
            <div
              className="glass-panel"
              style={{ padding: "2.5rem 2rem", borderRadius: "24px" }}
            >
              {/* Heading */}
              <div className="mb-8">
                <h2
                  className="display-heading text-3xl"
                  style={{ letterSpacing: "-1px" }}
                >
                  Sign in
                </h2>
                <p
                  className="text-body-muted mt-2"
                  style={{ fontSize: "0.9rem" }}
                >
                  Welcome back to DMIT
                </p>
              </div>

              {/* Username field */}
              <div className="mb-5">
                <Form.Field name="username">
                  <Form.Label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "hsl(215, 16%, 45%)" }}
                  >
                    {t("auth.usernameLabel")}
                  </Form.Label>
                  <Form.Control asChild>
                    <Input
                      type="username"
                      onChange={({ target: { value } }) => {
                        handleInput({ target: { name: "username", value } });
                      }}
                      value={username}
                      required
                      placeholder={t("auth.usernamePlaceholder")}
                      className="w-full"
                      style={{
                        background: "rgba(255,255,255,0.60)",
                        border: "1px solid rgba(0,0,0,0.08)",
                        borderRadius: "12px",
                        color: "hsl(220, 30%, 15%)",
                        outline: "none",
                        padding: "0.75rem 1rem",
                        backdropFilter: "blur(8px)",
                        transition: "border-color 0.2s, box-shadow 0.2s",
                      }}
                    />
                  </Form.Control>
                  <Form.Message match="valueMissing" className="field-invalid">
                    {t("auth.usernameRequired")}
                  </Form.Message>
                </Form.Field>
              </div>

              {/* Password field */}
              <div className="mb-7">
                <Form.Field name="password">
                  <Form.Label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "hsl(215, 16%, 45%)" }}
                  >
                    {t("auth.passwordLabel")}
                  </Form.Label>
                  <InputComponent
                    onChange={(value) => {
                      handleInput({ target: { name: "password", value } });
                    }}
                    value={password}
                    isForm
                    password={true}
                    required
                    placeholder={t("auth.passwordPlaceholder")}
                    className="w-full"
                  />
                  <Form.Message className="field-invalid" match="valueMissing">
                    {t("auth.passwordRequired")}
                  </Form.Message>
                </Form.Field>
              </div>

              {/* Sign In button — glass blue */}
              <Form.Submit asChild>
                <Button
                  className="glass-button w-full font-semibold"
                  type="submit"
                  style={{
                    padding: "0.8rem",
                    fontSize: "1rem",
                    letterSpacing: "0.03em",
                    fontFamily: "'Fustat', sans-serif",
                  }}
                >
                  {t("auth.signInButton")}
                </Button>
              </Form.Submit>

              {/* Sign up link */}
              <div
                className="mt-6 text-center text-sm"
                style={{ color: "hsl(215, 16%, 52%)" }}
              >
                {t("auth.noAccount")}{" "}
                <CustomLink to="/signup">
                  <span
                    className="font-semibold hover-glow"
                    style={{
                      color: "#0084FF",
                      cursor: "pointer",
                      transition: "color 0.2s",
                    }}
                  >
                    {t("auth.signUpLink")}
                  </span>
                </CustomLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form.Root>
  );
}
