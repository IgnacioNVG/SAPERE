import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {loadCalendarEntries} from '../../lib/calendar';
const escape=(value:string)=>value.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const stamp=(value:string)=>value.replace(/[-:]/g,'').slice(0,15);
const day=(value:string)=>value.slice(0,10).replace(/-/g,'');
const nextDay=(value:string)=>{const date=new Date(`${value.slice(0,10)}T00:00:00Z`);date.setUTCDate(date.getUTCDate()+1);return date.toISOString().slice(0,10).replace(/-/g,'')};
export const GET:APIRoute=async({locals})=>{
  if(!locals.user)return new Response('No autorizado',{status:403});
  const from=new Date();from.setUTCFullYear(from.getUTCFullYear()-1);const to=new Date();to.setUTCFullYear(to.getUTCFullYear()+3);
  const events=await loadCalendarEntries(env.DB,locals.user,from.toISOString().slice(0,16),to.toISOString().slice(0,16));
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SAPERE//Campus virtual//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Campus SAPERE'];
  for(const event of events){lines.push('BEGIN:VEVENT',`UID:${escape(event.source)}-${escape(event.id)}@sapere.cl`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}`);
    if(event.allDay)lines.push(`DTSTART;VALUE=DATE:${day(event.startsAt)}`,`DTEND;VALUE=DATE:${nextDay(event.endsAt)}`);else lines.push(`DTSTART;TZID=${event.timezone}:${stamp(event.startsAt)}`,`DTEND;TZID=${event.timezone}:${stamp(event.endsAt)}`);
    lines.push(`SUMMARY:${escape(event.title)}`,`DESCRIPTION:${escape([event.description,event.courseLabel].filter(Boolean).join('\n'))}`);if(event.location)lines.push(`LOCATION:${escape(event.location)}`);if(event.meetingUrl)lines.push(`URL:${escape(event.meetingUrl)}`);lines.push(`STATUS:${event.status==='cancelled'?'CANCELLED':'CONFIRMED'}`,'END:VEVENT');
  }
  lines.push('END:VCALENDAR');return new Response(lines.join('\r\n'),{headers:{'content-type':'text/calendar; charset=utf-8','content-disposition':'attachment; filename="calendario-sapere.ics"','cache-control':'private, no-store'}});
};
