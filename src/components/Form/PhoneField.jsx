import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const PhoneField = ({
  value,
  onChange,
  error,
  label = "Celular",
  required = false,
}) => {
  return (
    <div className="mb-2">
      <label className="block text-sm font-semibold text-blue-900 mb-1">
        {label}
      </label>
      <div className="relative">
        <PhoneInput
          country={"br"}
          value={value}
          onChange={onChange}
          inputClass="!w-full !h-12 !rounded-xl !pl-16 !pr-4 !py-2 !font-sans !text-blue-900 !bg-white/80 !shadow-md !border-2 !border-blue-200 focus:!border-blue-400 focus:!ring-2 focus:!ring-blue-100 transition-all duration-200"
          buttonClass="!border-none !bg-transparent !absolute !left-3 !top-1/2 !-translate-y-1/2"
          containerClass="!w-full !relative"
          inputProps={{
            name: "phoneNumber",
            required,
            autoFocus: false,
            placeholder: "(44) 98345-1234",
          }}
          masks={{ br: "(..) .....-...." }}
          specialLabel=""
          enableSearch
          countryCodeEditable={false}
          // ...agora permite números internacionais normalmente...
        />
        {error && (
          <p className="mt-1 text-sm text-red-600 font-semibold drop-shadow animate-pulse">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default PhoneField;
