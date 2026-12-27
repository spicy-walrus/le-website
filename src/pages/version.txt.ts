// Which commit is live: the Publish workflow waits for it. Netlify sets COMMIT_REF.
export const GET = () => new Response(`${process.env.COMMIT_REF ?? "local"}\n`);
