/* asl.cool/apgov: more near-miss answers for #write/fix and writing reps (2026-12-13), for the free-response questions in frq-more.js.
   Loaded after write-data.js. Keys are 'unit:question:part' (part 0 = A). Each: [answer that would NOT earn the point, why it falls short]. */
(function () {
  var N = GV.WRITE && GV.WRITE.near; if (!N) return;
  var add = {
    /* Unit 1 */
    '1:5:0': ['Congress votes on the amendment, and if it passes, it becomes part of the Constitution.', 'It leaves out the states. An amendment needs two-thirds of both houses to propose it AND three-fourths of the states to ratify it.'],
    '1:5:1': ['The amendment probably won’t pass because a lot of people think 16-year-olds are too young to vote.', 'It gives an opinion about voters, not the process. The point needs the supermajorities: two-thirds of Congress and 38 states must agree.'],
    '1:5:2': ['This shows federalism because the cities made their own choice.', 'It names federalism but never explains it. Say that states and localities run their own elections and can try policies the national government has not.'],
    '1:6:2': ['The uncovered cost went up from $100 million to $360 million.', 'That describes the trend (part B) again. A conclusion goes further: the national government sets more rules but pays a shrinking share, so the state carries more of the cost.'],
    '1:6:3': ['The state could just ignore the federal rules.', 'That is not a realistic, lawful response. Name a real path: lobbying Congress, joining other states, a lawsuit arguing commandeering, or pushing to limit unfunded mandates.'],
    '1:7:1': ['In Lopez, the Court ruled against the government because guns are dangerous.', 'Wrong reason. The Court said carrying a gun near a school is not economic activity, so it does not substantially affect interstate commerce. The motel’s business did.'],
    '1:7:2': ['The ruling made the national government more powerful.', 'True, but not explained. Say how: a broad reading of the commerce clause let Congress reach private businesses and enforce civil rights in every state.'],
    /* Unit 2 */
    '2:6:1': ['Senators care because the Supreme Court is very important.', 'Too general. Use the key fact: justices serve for life, so this nominee’s way of reading the Constitution could shape rulings for decades.'],
    '2:6:2': ['The president can veto the Supreme Court’s decisions.', 'Not a real check. Presidents veto bills, not rulings. Congress can pass a new law, propose an amendment, or impeach; the president names future justices.'],
    '2:7:2': ['When approval goes down, the president’s party loses seats.', 'That restates the relationship (part B). A conclusion explains what it means: midterms let voters check an unpopular president, often creating divided government.'],
    '2:8:1': ['In Marbury, the Court ruled on a case about a judge’s job, and in Nixon it ruled on the tapes.', 'It describes both cases but never connects them. Say what is similar: in both, the Court used judicial review to check another branch.'],
    '2:9:1': ['Both cases were about districts that looked strange on a map.', 'Shape alone is not the rule. The similarity is that race was the main reason for the lines, which triggers strict scrutiny under the equal protection clause.'],
    '2:10:3': ['Judges should use restraint because that is what the Constitution says.', 'The Constitution never uses the words “judicial restraint.” Reasoning has to explain how your evidence supports the claim, for example why unelected judges should defer to elected branches.'],
    '2:11:4': ['Some people think the president should decide. They are wrong.', 'Saying “they are wrong” is not a rebuttal. Explain why: concede the need for speed in a sudden attack, then show why longer conflicts still need Congress.'],
    /* Unit 3 */
    '3:5:1': ['The judge will throw out the case because the police did something wrong.', 'Too vague. Name the exclusionary rule: evidence from an unreasonable, warrantless search of the phone cannot be used at trial.'],
    '3:5:2': ['The 4th Amendment applies to everyone in the country.', 'It skips how. The Bill of Rights first limited only the national government; the Court applied the 4th Amendment to the states through the 14th Amendment (selective incorporation).'],
    '3:6:3': ['Women can vote now, so more women are in the legislature.', 'It hints at the 19th Amendment but never names it or explains the link. Name the amendment or law and say how it expanded women’s participation.'],
    '3:7:1': ['Schenck lost because his speech was more dangerous than Brandenburg’s.', 'Close, but it needs the legal reason: Schenck was decided in wartime under the looser “clear and present danger” test; Brandenburg set the stricter imminent-lawless-action test.'],
    '3:8:1': ['The New York Times won because newspapers have freedom of the press.', 'Both cases involve freedom of the press, so this does not explain the difference. The Times was an independent paper facing prior restraint; Hazelwood’s paper was sponsored by the school.'],
    '3:9:1': ['The Amish won and Smith lost because the Amish religion is older.', 'Not the Court’s reason. Smith involved a neutral criminal law that applies to everyone; Yoder weighed a school rule against a serious burden on a whole religious way of life.'],
    '3:9:2': ['Congress disagreed with the decision.', 'It needs the action: Congress passed the Religious Freedom Restoration Act (1993), requiring a compelling interest before burdening religious practice.'],
    '3:10:4': ['I understand that some people disagree, but I still think I am right.', 'This mentions the other side without stating it or answering it. Name the opposing argument (wartime or emergencies) and then concede, refute, or rebut it.'],
    /* Unit 4 */
    '4:6:1': ['Social media has a lot of fake news, which makes people angry.', 'It never explains polarization. Say how: feeds show people stories they already agree with (echo chambers), so different groups see different facts and drift apart.'],
    '4:7:2': ['Young people use social media and older people watch TV.', 'That describes the data again. A conclusion applies it: candidates would target young voters with online ads and older voters with TV ads.'],
    '4:7:3': ['The data could be wrong.', 'Too vague to earn the point. Name a real limitation: the table shows where people get news, not how much or how accurate it is.'],
    '4:5:4': ['Other people think the government should do more, but they are wrong because markets are better.', 'This only repeats the claim. A rebuttal answers the other side’s reason, for example conceding that pollution needs rules but arguing for targeted rules, not a large role.'],
    /* Unit 5 */
    '5:6:2': ['Incumbents keep winning because voters like them.', 'Too general, and the data show voters dislike Congress. Explain the incumbency advantage: name recognition, casework, fundraising, and safe districts.'],
    '5:6:3': ['Senators have longer terms, so they are less popular.', 'Term length is not the reason. Senators represent whole states with more mixed electorates, cannot be protected by redistricting, and face stronger, better-funded challengers.'],
    '5:7:1': ['Social media is popular with young people, so she won.', 'It never uses the scenario’s key facts: little money and no party support. Explain that social media let her reach voters directly and cheaply.'],
    '5:7:2': ['Political parties are less popular today.', 'Popularity is not the point. Explain the change in role: candidate-centered campaigns and primaries let candidates win without party leaders, weakening party control over nominations.']
  };
  Object.keys(add).forEach(function (k) { if (!N[k]) N[k] = add[k]; });
})();
