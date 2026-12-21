import { Fragment, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { FormLayout } from "@app/shared/layouts";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { Alert, Button, Dropdown, InputText, useTheme } from "@alpac/design-system";
import fondoLogin from "@app/assets/login/fondo-grupo-vassalli.jpg";
import { ContentLoaded } from "@app/shared/components/content-loaded/content-loaded";
import { useAuth } from "@app/modules/auth/ui/hooks/useAuth";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { LoginRequest } from "@app/modules/auth/domain/ApiContract/Requests/login.request";
import type { GetCompaniesResponse } from "@app/modules/auth/domain/ApiContract/Responses/get-companies.response";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { setDocumentFavicon } from "@app/shared/utils/set-document-favicon";
import defaultColorLogo from "@app/assets/logos/color/vasalli-neutral-logo.png";
import defaultNeutralLogo from "@app/assets/logos/blanco/vasalli-logo.png";
import { SnowfallOverlay } from "@app/shared/components/snowfall-overlay/snowfall-overlay";

const DEFAULT_LOGIN_BRANDING = "Grupo Vassalli";

const LOGIN_LABEL_CLASS =
  "text-slate-600 [@media(max-height:780px)]:text-[12.5px]! [@media(max-height:660px)]:text-[11.5px]!";
const LOGIN_INPUT_CLASS =
  "[@media(max-height:780px)]:h-10! [@media(max-height:780px)]:py-1.5! [@media(max-height:780px)]:text-[13.5px]! [@media(max-height:660px)]:h-9! [@media(max-height:660px)]:py-1! [@media(max-height:660px)]:text-[12.5px]!";
const LOGIN_DROPDOWN_VALUE_CLASS =
  "text-zinc-900 [@media(max-height:780px)]:text-[13.5px]! [@media(max-height:660px)]:text-[12.5px]!";
const LOGIN_DROPDOWN_MENU_CLASS =
  "[@media(max-height:780px)]:text-[13px]! [@media(max-height:660px)]:text-[12px]!";

function resolveGrupoVasalliCompanyId(
  companies: GetCompaniesResponse[] | undefined,
): string | null {
  if (!Array.isArray(companies) || companies.length === 0) return null;
  const normalize = (s: string) =>
    s?.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const match = companies.find((c) => {
    const alias = normalize(c.alias ?? "ALPAC");
    const name = normalize(c.company_name ?? "ALPAC") ;
    const blob = `${alias} ${name}`;
    return blob.includes("vasalli") || blob.includes("vassalli");
  });
  return match?.company_id ?? null;  
}

export const LoginPage = function () {
  const { theme } = useTheme();
  const { getMappedError } = useMappedError();

  // Forzar light mode en todo el documento mientras el login esté montado
  // (incluidos portales como Dropdown y tooltips), restaurando el tema al salir.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", "light");
    root.style.colorScheme = "light";
    return () => {
      root.setAttribute("data-theme", theme);
      root.style.colorScheme = theme;
    };
  }, [theme]);
  const { GetCompaniesQuery } = useCompanies();
  const { startLoginProcess } = useAuth();
  const [showAuthError, setShowAuthError] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [errorTitle, setErrorTitle] = useState("Error");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUserBlockedError, setIsUserBlockedError] = useState(false);

  const { data, isLoading } = GetCompaniesQuery;

  const companyOptions = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.map((c: GetCompaniesResponse) => ({
      label: c.alias ?? c.company_name ?? "",
      value: c.company_id,
      image: c.image_url ?? "",
    }));
  }, [data]);

  const {
    handleSubmit,
    register,
    setError,
    setValue,
    control,
    formState: { errors, isDirty, isValid },
  } = useForm<LoginRequest>({
    mode: "onChange",
    defaultValues: {
      password: "",
      username: "",
      company_id: "",
    },
  });

  const selectedCompanyId = useWatch({
    control,
    name: "company_id",
  });

  const defaultCompanyId = useMemo(
    () => resolveGrupoVasalliCompanyId(Array.isArray(data) ? data : undefined),
    [data],
  );

  useEffect(() => {
    if (!defaultCompanyId) return;
    setValue("company_id", defaultCompanyId, {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [defaultCompanyId, setValue]);

  const brandingName = useMemo(() => {
    if (!Array.isArray(data) || !selectedCompanyId) {
      return DEFAULT_LOGIN_BRANDING;
    }
    const company = data.find((c) => c.company_id === selectedCompanyId);

    return company?.company_name || company?.alias || DEFAULT_LOGIN_BRANDING;
  }, [data, selectedCompanyId]);

  useEffect(() => {
    document.title = brandingName;
  }, [brandingName]);

  const companyLogos = useMemo(() => {
    if (!Array.isArray(data) || !selectedCompanyId) {
      return { color: defaultColorLogo, neutral: defaultNeutralLogo };
    }
    const company = data.find((c) => c.company_id === selectedCompanyId);
    if (!company) {
      return { color: defaultColorLogo, neutral: defaultNeutralLogo };
    }

    const colorLogo = company.image_url ?? defaultColorLogo;
    const neutralLogo =
      company.neutral_image_url ?? company.image_url ?? defaultNeutralLogo;

    return { color: colorLogo, neutral: neutralLogo };
  }, [data, selectedCompanyId]);

  useEffect(() => {
    if (!Array.isArray(data) || !selectedCompanyId) return;
    useCompanyStore.setState({
      urlImage: companyLogos.color,
      neutralUrlImage: companyLogos.neutral,
    });
  }, [data, selectedCompanyId, companyLogos.color, companyLogos.neutral]);

  useEffect(() => {
    setDocumentFavicon(companyLogos.color, selectedCompanyId || "default");
  }, [companyLogos.color, selectedCompanyId]);

  const handleLogin = async function (state: LoginRequest) {
    try {
      setShowAuthError(false);

      if (state.company_id === "") {
        setError("company_id", {
          type: "value",
          message: "Debe seleccionar la empresa de origen",
        });
        return;
      }

      await startLoginProcess.mutateAsync({
        password: state.password,
        username: state.username,
        company_id: state.company_id,
      });
    } catch (error) {
      const mappedError = getMappedError(error as ApiErrorResponse);
      const isBlocked = mappedError.typeError === "ERP:USER_BLOCKED";
      const isInactive = mappedError.typeError === "ERP:USER_UNACTIVE";
      const isInvalidPassword =
        mappedError.typeError === "ERP:InvalidPassword" ||
        mappedError.typeError === "ERP:InvalidCredentials";

      setIsUserBlockedError(isBlocked);
      setErrorTitle(
        isBlocked
          ? "Usuario bloqueado"
          : isInactive
            ? "Cuenta inactiva"
            : isInvalidPassword
              ? "Contraseña incorrecta"
              : "Error",
      );
      setShowAuthError(true);
      setIsExiting(false);
      setErrorMessage(
        isBlocked
          ? "El usuario ha sido bloqueado. Comuníquese con el área de IT."
          : isInvalidPassword
            ? "Contraseña incorrecta."
            : mappedError.description,
      );
      setValue("password", "", {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  };

  const handleDismiss = () => {
    setIsExiting(true);

    setTimeout(() => {
      setShowAuthError(false);
      setIsExiting(false);
    }, 800);
  };

  useEffect(() => {
    if (showAuthError && !isUserBlockedError) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [showAuthError, isUserBlockedError]);

  if (isLoading && !data) {
    return <ContentLoaded imageUrl={companyLogos.neutral} />;
  }

  return (
    <Fragment>
      <div
        className="relative flex h-dvh w-full items-stretch justify-center overflow-hidden bg-cover bg-center md:items-center"
        style={{ backgroundImage: `url(${fondoLogin})` }}
      >
        <div className="absolute inset-0 z-0 bg-slate-950/35 backdrop-brightness-[0.62] backdrop-blur-[1.5px]"></div>
        <SnowfallOverlay showStaticSnow={false} showSnowman={false} flakeCount={60} />

        <div className="relative z-10 flex h-full w-full items-stretch justify-center md:items-center">
          <FormLayout
            title="Bienvenido"
            imageUrl={companyLogos.color}
            copyrightEntityName={brandingName}
          >
            <form
              onSubmit={handleSubmit(handleLogin)}
              className="flex h-full flex-col justify-center gap-3 [@media(max-height:760px)]:gap-2.5 [@media(max-height:640px)]:gap-2"
            >
              <Controller
                name="company_id"
                control={control}
                rules={{
                  required: "Debe seleccionar una empresa",
                  validate: (val) => val !== "" || "Selección inválida",
                }}
                render={({ field }) => (
                  <Dropdown
                    label="Empresas"
                    appearance="light"
                    labelClassName={LOGIN_LABEL_CLASS}
                    className={LOGIN_INPUT_CLASS}
                    valueClassName={LOGIN_DROPDOWN_VALUE_CLASS}
                    menuClassName={LOGIN_DROPDOWN_MENU_CLASS}
                    options={companyOptions}
                    placeholder="Seleccione su empresa"
                    onChange={(value) => {
                      field.onChange(value);
                    }}
                    error={errors.company_id && errors.company_id.message}
                    value={field.value}
                  />
                )}
              />

              <InputText
                type="text"
                label="Usuario / Correo"
                labelClassName={LOGIN_LABEL_CLASS}
                className={LOGIN_INPUT_CLASS}
                placeholder="Ingrese su usuario o correo"
                {...register("username", {
                  required: "El usuario o correo es requerido",
                })}
                error={errors.username && errors.username.message}
              />

              <InputText
                label="Contraseña"
                labelClassName={LOGIN_LABEL_CLASS}
                className={LOGIN_INPUT_CLASS}
                type="password"
                placeholder="Ingrese su contraseña"
                isPassword
                {...register("password", {
                  required: "La contraseña es requerida",
                  minLength: {
                    value: 6,
                    message: "La contraseña debe tener al menos 6 caracteres",
                  },
                })}
                error={errors.password && errors.password.message}
              />

              <div className="mt-1 flex w-full flex-col [@media(max-height:640px)]:mt-0.5">
                <Button
                  disabled={!isDirty || !isValid || startLoginProcess.isPending}
                  label="Iniciar sesión"
                  isLoading={startLoginProcess.isPending}
                  size="giant"
                  className="w-full! rounded-xl! font-semibold! shadow-sm! transition-all! duration-200! hover:shadow-md! [@media(max-height:760px)]:py-2.5! [@media(max-height:640px)]:py-2! [@media(max-height:640px)]:text-sm!"
                />
              </div>

              {showAuthError && (
                <div
                  className={`mt-2 flex w-full flex-col animate-fade-alert ${isExiting ? "hide" : ""}`}
                >
                  <Alert
                    title={errorTitle}
                    message={errorMessage || "Ocurrio un error inesperado"}
                    type="error"
                    onClose={handleDismiss}
                  />
                </div>
              )}
            </form>
          </FormLayout>
        </div>
      </div>
    </Fragment>
  );
};
