export const kpis = [
  { label: "Customers", value: "7,043", change: "+2.1%", good: true },
  { label: "Churn rate", value: "26.5%", change: "-1.2 pts", good: true },
  { label: "Revenue at risk", value: "$139k", change: "+4.8%", good: false },
  { label: "High-risk customers", value: "612", change: "+38", good: false },
];

export const monthlyChurn = [
  { month: "Jan", rate: 27.8 }, { month: "Feb", rate: 28.1 },
  { month: "Mar", rate: 27.4 }, { month: "Apr", rate: 27.9 },
  { month: "May", rate: 27.0 }, { month: "Jun", rate: 26.8 },
  { month: "Jul", rate: 27.2 }, { month: "Aug", rate: 26.9 },
  { month: "Sep", rate: 26.4 }, { month: "Oct", rate: 26.7 },
  { month: "Nov", rate: 26.1 }, { month: "Dec", rate: 26.5 },
];

export const churnByContract = [
  { contract: "Month-to-month", rate: 42.7 },
  { contract: "One year", rate: 11.3 },
  { contract: "Two year", rate: 2.8 },
];

export const atRisk = [
  { id: "C-1042", contract: "Month-to-month", monthly: 94.5, tenure: 3, risk: 91, reason: "New customer, high monthly charge" },
  { id: "C-2310", contract: "Month-to-month", monthly: 79.9, tenure: 5, risk: 86, reason: "Month-to-month, no tech support" },
  { id: "C-0876", contract: "Month-to-month", monthly: 101.2, tenure: 9, risk: 81, reason: "Fibre plan, electronic cheque payment" },
  { id: "C-3391", contract: "One year", monthly: 88.4, tenure: 14, risk: 64, reason: "Recent price increase" },
  { id: "C-1755", contract: "Month-to-month", monthly: 69.1, tenure: 11, risk: 58, reason: "No online security add-on" },
  { id: "C-4120", contract: "One year", monthly: 74.3, tenure: 20, risk: 41, reason: "Contract ends in 30 days" },
];
