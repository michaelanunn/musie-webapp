export const summarizePractice = (logs: {created_at:string;minutes:number}[], now: Date) => {
  const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));
  const weeklyPractice=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>({day,hours:0}));
  const end=new Date(start);end.setDate(end.getDate()+7);
  for(const log of logs){const date=new Date(log.created_at);if(date>=start&&date<end)weeklyPractice[(date.getDay()+6)%7].hours+=log.minutes/60;}
  return {hours:Math.round(weeklyPractice.reduce((sum,day)=>sum+day.hours,0)*10)/10,weeklyPractice};
};
