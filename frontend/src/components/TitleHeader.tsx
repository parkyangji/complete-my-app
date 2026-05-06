interface TitleHeaderProps {
  title: string;
  description?: string;
}

function TitleHeader({
  title,
  description
}: TitleHeaderProps) {
  return (
    <section className="bg-white px-6 pb-5 pt-6">
      <h1 className="text-[1.45rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-body font-medium leading-normal text-[#b1b1b1]">
          {description}
        </p>
      )}
    </section>
  );
}

export default TitleHeader;
