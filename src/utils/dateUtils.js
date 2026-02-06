// Responsabilidade única: gerar um array com os próximos 7 dias a partir de uma data inicial.
export const getNextSevenDays = (startDate) => {
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(startDate);
    nextDay.setDate(startDate.getDate() + i);
    dates.push(nextDay);
  }
  return dates;
};
