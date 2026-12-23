// The "AI workflow" section: one tab per kind of work.
// The first prompt is quoted from the real brief for this website. The other
// two are examples: replace them with prompts you have used, if you like.
export const workflow = [
  { id: 'build', tab: 'Build websites',
    title: 'Start with a brief, not a request',
    label: 'From the brief for this website',
    prompt: 'Create a detailed plan and a responsive, animated portfolio website using ReactJS. Use React to build reusable components and manage state effectively. Incorporate subtle and smooth animations to enhance user engagement without compromising accessibility.',
    steps: ['Say who it is for, what it must do and what to avoid.', 'Ask for a plan first, then small reusable parts.', 'Try the result on a phone, on a desktop and with only a keyboard.'] },
  { id: 'fix', tab: 'Fix bugs',
    title: 'Ask for the cause before the cure',
    label: 'Example prompt',
    prompt: 'This function returns yesterday\u2019s date for users in India. Here are the function, the input and the result I expected. Explain the cause before you change anything. Then give me the smallest fix, and one test that fails without it.',
    steps: ['Give the input, the actual result and the expected result.', 'Reject a fix that comes without an explanation.', 'Keep the test, so the bug cannot return unnoticed.'] },
  { id: 'check', tab: 'Check for errors',
    title: 'Name the failures to look for',
    label: 'Example prompt',
    prompt: 'Review this change for errors only, not style. Check empty input, failed requests and missing fields. For each problem, give the line, the input that triggers it and how serious it is. If you find none, say so.',
    steps: ['List the failure types, so the review has a target.', 'Ask for the input that triggers each problem.', 'Reproduce a problem before fixing it.'] }
];
