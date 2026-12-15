export class RemoteRejection extends Error {
  readonly problems: string[];

  constructor(problems: string[]) {
    super(problems.join("; "));
    this.name = "RemoteRejection";
    this.problems = problems;
  }
}
