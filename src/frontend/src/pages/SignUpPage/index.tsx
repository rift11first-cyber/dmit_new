import * as Form from "@radix-ui/react-form";
import { type FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import InputComponent from "@/components/core/parameterRenderComponent/components/inputComponent";
import { useAddUser } from "@/controllers/API/queries/auth";
import { CustomLink } from "@/customization/components/custom-link";
import { useCustomNavigate } from "@/customization/hooks/use-custom-navigate";
import { track } from "@/customization/utils/analytics";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { CONTROL_INPUT_STATE } from "../../constants/constants";
import useAlertStore from "../../stores/alertStore";
import type {
  inputHandlerEventType,
  signUpInputStateType,
  UserInputType,
} from "../../types/components";

export default function SignUp(): JSX.Element {
  const [inputState, setInputState] =
    useState<signUpInputStateType>(CONTROL_INPUT_STATE);

  const [isDisabled, setDisableBtn] = useState<boolean>(true);

  const { t } = useTranslation();
  const { password, cnfPassword, username } = inputState;
  const setSuccessData = useAlertStore((state) => state.setSuccessData);
  const setErrorData = useAlertStore((state) => state.setErrorData);
  const navigate = useCustomNavigate();

  const { mutate: mutateAddUser } = useAddUser();

  function handleInput({
    target: { name, value },
  }: inputHandlerEventType): void {
    setInputState((prev) => ({ ...prev, [name]: value }));
  }

  useEffect(() => {
    if (password !== cnfPassword) return setDisableBtn(true);
    if (password === "" || cnfPassword === "") return setDisableBtn(true);
    if (username === "") return setDisableBtn(true);
    setDisableBtn(false);
  }, [password, cnfPassword, username, handleInput]);

  function handleSignup(): void {
    const { username, password } = inputState;
    const newUser: UserInputType = {
      username: username.trim(),
      password: password.trim(),
    };

    mutateAddUser(newUser, {
      onSuccess: (user) => {
        track("User Signed Up", user);
        setSuccessData({
          title: t("auth.signUpSuccess"),
        });
        navigate("/login");
      },
      onError: (error) => {
        const {
          response: {
            data: { detail },
          },
        } = error;
        setErrorData({
          title: t("errors.signup"),
          list: [detail],
        });
      },
    });
  }

  return (
    <Form.Root
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        if (password === "") {
          event.preventDefault();
          return;
        }

        const _data = Object.fromEntries(new FormData(event.currentTarget));
        event.preventDefault();
      }}
      className="h-screen w-full"
    >
      {/* Pure white background with ambient glow */}
      <div
        className="relative flex h-full w-full flex-col items-center justify-center"
        style={{ background: "#ffffff" }}
      >
        {/* Ambient glow orb */}
        <div
          className="pointer-events-none absolute glow-breathe"
          style={{
            top: "-15%",
            left: "-10%",
            width: "55%",
            height: "65%",
            background:
              "radial-gradient(ellipse at center, rgba(96,177,255,0.16) 0%, rgba(49,154,255,0.06) 40%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />

        {/* Glass form panel */}
        <div
          className="glass-panel relative z-10 flex w-80 flex-col items-center justify-center gap-2"
          style={{ padding: "2.5rem 2rem", borderRadius: "24px" }}
        >
          {/* DMIT wordmark */}
          <span
            className="mb-4 text-2xl font-black tracking-widest"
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

          <span
            className="display-heading mb-6 text-2xl"
            style={{ letterSpacing: "-0.5px" }}
          >
            {t("auth.signupTitle")}
          </span>

          <div className="mb-3 w-full">
            <Form.Field name="username">
              <Form.Label
                className="data-[invalid]:label-invalid mb-1 block text-sm font-medium"
                style={{ color: "hsl(215, 16%, 45%)" }}
              >
                {t("auth.usernameLabel")}{" "}
                <span className="font-medium text-destructive">*</span>
              </Form.Label>

              <Form.Control asChild>
                <Input
                  type="username"
                  onChange={({ target: { value } }) => {
                    handleInput({ target: { name: "username", value } });
                  }}
                  value={username}
                  className="w-full"
                  required
                  placeholder={t("auth.usernamePlaceholder")}
                  style={{
                    background: "rgba(255,255,255,0.60)",
                    border: "1px solid rgba(0,0,0,0.08)",
                    borderRadius: "12px",
                    padding: "0.7rem 1rem",
                    backdropFilter: "blur(8px)",
                  }}
                />
              </Form.Control>

              <Form.Message match="valueMissing" className="field-invalid">
                {t("auth.usernameRequired")}
              </Form.Message>
            </Form.Field>
          </div>

          <div className="mb-3 w-full">
            <Form.Field name="password" serverInvalid={password != cnfPassword}>
              <Form.Label
                className="data-[invalid]:label-invalid mb-1 block text-sm font-medium"
                style={{ color: "hsl(215, 16%, 45%)" }}
              >
                {t("auth.passwordLabel")}{" "}
                <span className="font-medium text-destructive">*</span>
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
                {t("auth.passwordEnterRequired")}
              </Form.Message>

              {password != cnfPassword && (
                <Form.Message className="field-invalid">
                  {t("errors.passwordMismatch")}
                </Form.Message>
              )}
            </Form.Field>
          </div>

          <div className="w-full">
            <Form.Field
              name="confirmpassword"
              serverInvalid={password != cnfPassword}
            >
              <Form.Label
                className="data-[invalid]:label-invalid mb-1 block text-sm font-medium"
                style={{ color: "hsl(215, 16%, 45%)" }}
              >
                {t("auth.confirmPasswordLabel")}{" "}
                <span className="font-medium text-destructive">*</span>
              </Form.Label>

              <InputComponent
                onChange={(value) => {
                  handleInput({ target: { name: "cnfPassword", value } });
                }}
                value={cnfPassword}
                isForm
                password={true}
                required
                placeholder={t("auth.confirmPasswordPlaceholder")}
                className="w-full"
              />

              <Form.Message className="field-invalid" match="valueMissing">
                {t("auth.confirmPasswordRequired")}
              </Form.Message>
            </Form.Field>
          </div>

          <div className="w-full">
            <Form.Submit asChild>
              <Button
                disabled={isDisabled}
                type="submit"
                className="glass-button mr-3 mt-6 w-full font-semibold"
                onClick={() => {
                  handleSignup();
                }}
                style={{
                  padding: "0.75rem",
                  fontFamily: "'Fustat', sans-serif",
                }}
              >
                {t("auth.signupButton")}
              </Button>
            </Form.Submit>
          </div>
          <div className="w-full">
            <CustomLink to="/login">
              <Button
                className="w-full hover-lift"
                variant="outline"
                style={{
                  borderRadius: "16px",
                  border: "1px solid rgba(0,0,0,0.08)",
                }}
              >
                {t("auth.haveAccount")}&nbsp;<b>{t("auth.signInLink")}</b>
              </Button>
            </CustomLink>
          </div>
        </div>
      </div>
    </Form.Root>
  );
}
