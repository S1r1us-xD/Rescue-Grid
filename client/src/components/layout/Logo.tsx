export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" stroke="#0891B2" strokeWidth="1.5" opacity="0.25" />
      <circle cx="20" cy="20" r="12" stroke="#0891B2" strokeWidth="1.5" opacity="0.45" />
      <path
        d="M20 8C20 8 12 17.5 12 23.5C12 27.6 15.6 31 20 31C24.4 31 28 27.6 28 23.5C28 17.5 20 8 20 8Z"
        fill="#0891B2"
      />
      <circle cx="20" cy="23" r="2.2" fill="#FAFAF9" />
      <circle cx="14" cy="30" r="1.6" fill="#8B5E3C" />
      <circle cx="26" cy="30" r="1.6" fill="#8B5E3C" />
      <circle cx="20" cy="33" r="1.6" fill="#8B5E3C" />
      <path d="M14 30L20 33L26 30" stroke="#8B5E3C" strokeWidth="1.2" />
    </svg>
  );
}
