import type { ReactNode } from "react";

interface SectionTitleProps {
    children: ReactNode;
    className?: string;
}

function SectionTitle({children, className = ""}: SectionTitleProps){
    const titleClassName = ["section-title", className,].filter(Boolean).join(" ");

    return(
        <h2 className={titleClassName}>{children}</h2>
    );
}

export default SectionTitle;