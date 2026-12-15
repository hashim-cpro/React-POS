const directive = /^\s*(eslint|@ts-expect-error|@vitest-environment)/;

export default {
  meta: {
    type: "suggestion",
    messages: { comment: "No comments in code: let names and structure explain it." },
    schema: [],
  },
  create(context) {
    const source = context.sourceCode;
    return {
      Program() {
        source
          .getAllComments()
          .filter((comment) => !directive.test(comment.value))
          .forEach((comment) => context.report({ loc: comment.loc, messageId: "comment" }));
      },
    };
  },
};
