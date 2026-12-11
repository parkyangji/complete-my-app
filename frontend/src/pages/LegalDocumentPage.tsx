import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link, useLocation, useNavigate } from "react-router";
import Header from "../components/Header";
import { ROUTES } from "../constants/routes";
import privacyPolicy from "../../../docs/legal/privacy-policy.md?raw";
import termsOfService from "../../../docs/legal/terms-of-service.md?raw";

const documents = {
  privacy: { title: "개인정보 처리방침", content: privacyPolicy },
  terms: { title: "서비스 이용약관", content: termsOfService },
};

interface LegalDocumentPageProps {
  type: keyof typeof documents;
}

function LegalDocumentPage({ type }: LegalDocumentPageProps) {
  const document = documents[type];
  const location = useLocation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (location.key === "default") {
      navigate(ROUTES.LOGIN, { replace: true });
      return;
    }
    navigate(-1);
  };

  return (
    <>
      <Header title={document.title} onBackClick={handleBack} />
      <section key={type} aria-label={document.title} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-4 bg-grey-bg">
        <article className="text-description font-normal leading-[19px] text-[#777] [overflow-wrap:anywhere]
          [&_h1]:mb-5 [&_h1]:text-inherit [&_h1]:font-normal
          [&_h2]:mt-6 [&_h2]:text-inherit [&_h2]:font-normal
          [&_h3]:text-inherit [&_h3]:font-normal
          [&_p]:mb-5 [&_ul]:list-none [&_ol]:list-none
          [&_strong]:font-normal [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-[3px]
          [&_code]:[font-family:inherit] [&_code]:whitespace-pre-wrap
          [&_pre]:whitespace-pre-wrap [&_hr]:my-6 [&_hr]:border-0">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => {
                const route = href === "privacy-policy.md" ? ROUTES.PRIVACY
                  : href === "terms-of-service.md" ? ROUTES.TERMS : null;
                if (route) return <Link to={route}>{children}</Link>;
                if (href?.startsWith("#")) return <a href={href}>{children}</a>;
                if (href && /^https?:\/\//i.test(href)) {
                  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
                }
                // 내부 검토 문서 등 공개 경로가 없는 상대 링크는 글자만 표시한다.
                return <span>{children}</span>;
              },
            }}
          >
            {document.content}
          </Markdown>
        </article>
      </section>
    </>
  );
}

export default LegalDocumentPage;
