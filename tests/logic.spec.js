import {money,cartTotal,cartCount,addItem,removeItem,setQty,filterProducts,validEmail,validPhone,validOrder} from '../src/logic.js';
const products=[{code:'A',name:'Gas 5 kg',category:'Gas',residentialPrice:5000,stock:3},{code:'B',name:'Regulador',category:'Accesorios',residentialPrice:2000,stock:2}];
describe('Tienda El VolcÃ¡n - 10 pruebas unitarias',()=>{
it('01 formatea precio en CLP',()=>expect(money(5000)).toContain('5.000'));
it('02 calcula total de carrito',()=>expect(cartTotal([{code:'A',qty:2}],products)).toBe(10000));
it('03 suma unidades del carrito',()=>expect(cartCount([{code:'A',qty:2},{code:'B',qty:1}])).toBe(3));
it('04 agrega un producto nuevo',()=>expect(addItem([],'A',3)).toEqual([{code:'A',qty:1}]));
it('05 incrementa sin superar stock',()=>expect(addItem([{code:'A',qty:3}],'A',3)[0].qty).toBe(3));
it('06 elimina producto',()=>expect(removeItem([{code:'A',qty:1}],'A')).toEqual([]));
it('07 limita cantidad al stock',()=>expect(setQty([{code:'A',qty:1}],'A',10,3)[0].qty).toBe(3));
it('08 filtra productos por nombre y categorÃ­a',()=>expect(filterProducts(products,'gas','Gas').length).toBe(1));
it('09 valida email correcto e incorrecto',()=>{expect(validEmail('cliente@correo.cl')).toBeTrue();expect(validEmail('invalido')).toBeFalse()});
it('10 valida pedido y rechaza carrito vacÃ­o',()=>{expect(validOrder('Ana','ana@mail.cl','Calle 1',[{code:'A',qty:1}])).toBeTrue();expect(validOrder('Ana','ana@mail.cl','Calle 1',[])).toBeFalse()});
});

