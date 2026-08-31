import Image from "next/image";

export function DisciplineBrand({ mobile = false }: { mobile?: boolean }) {
  const logoSize = mobile ? 40 : 48;

  return (
    <span
      className={`inline-flex items-center font-[var(--font-serif)] leading-none ${mobile ? "text-2xl" : "text-3xl"}`}
    >
      <Image
        src="/discipline-logo.png"
        width={logoSize}
        height={logoSize}
        alt=""
        className={`${mobile ? "rounded-lg" : "rounded-xl"} shrink-0 object-contain`}
      />
      <span>iscipline</span>
    </span>
  );
}
