
function Input({ label, type = "text", value, onChange, placeholder }) {
  return (
    <label className="flex flex-col gap-1.5">
      {label}
      <input
        className="min-h-11 rounded-[10px] border border-line-strong bg-white px-3"
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}

export default Input;