const encoder=new TextEncoder();

function crc32(data:Uint8Array){
  let crc=0xffffffff;
  for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  return (crc^0xffffffff)>>>0;
}

const u16=(value:number)=>new Uint8Array([value&255,(value>>>8)&255]);
const u32=(value:number)=>new Uint8Array([value&255,(value>>>8)&255,(value>>>16)&255,(value>>>24)&255]);
const concat=(parts:Uint8Array[])=>{const out=new Uint8Array(parts.reduce((sum,p)=>sum+p.length,0));let offset=0;for(const part of parts){out.set(part,offset);offset+=part.length}return out};

export type ZipFile={name:string;data:string|Uint8Array};

export function createStoredZip(files:ZipFile[]){
  const localParts:Uint8Array[]=[];const centralParts:Uint8Array[]=[];let offset=0;
  for(const file of files){
    const name=encoder.encode(file.name.replaceAll('\\','/'));const data=typeof file.data==='string'?encoder.encode(file.data):file.data;const crc=crc32(data);
    const local=concat([u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name,data]);
    localParts.push(local);
    centralParts.push(concat([u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]));
    offset+=local.length;
  }
  const central=concat(centralParts);const end=concat([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(central.length),u32(offset),u16(0)]);
  return concat([...localParts,central,end]);
}
