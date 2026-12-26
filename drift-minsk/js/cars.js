export const CARS=[
{id:'e36',name:'BMW E36',desc:'Лёгкая классика для боковых проходов',power:280,grip:58,color:'#d7dce0',mass:1,acc:1},
{id:'e46',name:'BMW E46',desc:'Сбалансированный корч с цепким задним приводом',power:360,grip:68,color:'#b7c7d4',mass:1.08,acc:1.12},
{id:'vaz2107',name:'ВАЗ 2107',desc:'Жигули на злой подвеске. Дёшево и сердито',power:210,grip:43,color:'#b8a05e',mass:.92,acc:.9},
{id:'s15',name:'Nissan Silvia S15',desc:'Японская легенда для длинных перекладок',power:420,grip:73,color:'#9d2430',mass:1.04,acc:1.25}
];
export function createCarState(car){return {car,x:0,y:0,vx:0,vz:0,speed:0,heading:0,slip:0,lateralVelocity:0,steerAngle:0,score:0,combo:0,smoke:[],skid:[],time:0};}
