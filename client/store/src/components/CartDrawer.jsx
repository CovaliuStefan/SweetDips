import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectItems, selectTotal, selectPieces, setQty, removeItem } from '../store/cartSlice';
import { MENU, describe, linePrice, formatPrice } from '../domain/menu';
import { img } from '../assets';
import Sheet from './shell/Sheet';
import { IconClose, IconPlus, IconMinus, IconTrash, IconArrow } from './shell/icons';
import './cart-drawer.css';

function Line({ item }) {
    const dispatch = useDispatch();
    const shape = MENU.shapes[item.shape];
    const title = `${shape.label}, ${shape.pieceLabel}`;

    return (
        <li className="sd-line">
            <img className="sd-line__img" src={img(MENU.toppings[item.topping].image)} alt="" width="64" height="64" loading="lazy" />
            <div className="sd-line__body">
                <p className="sd-line__title">{title}</p>
                <p className="sd-line__desc">{describe(item)}</p>
                <div className="sd-line__row">
                    <div className="sd-stepper" role="group" aria-label={`Cantitate, ${title}`}>
                        <button type="button" aria-label="Scade cantitatea" onClick={() => dispatch(setQty({ id: item.id, qty: item.qty - 1 }))}><IconMinus /></button>
                        <output aria-live="polite">{item.qty}</output>
                        <button type="button" aria-label="Crește cantitatea" disabled={item.qty >= 30} onClick={() => dispatch(setQty({ id: item.id, qty: item.qty + 1 }))}><IconPlus /></button>
                    </div>
                    <p className="sd-line__price">{formatPrice(linePrice(item))}</p>
                </div>
            </div>
            <button type="button" className="sd-line__remove" aria-label={`Șterge ${title} din coș`} onClick={() => dispatch(removeItem(item.id))}>
                <IconTrash />
            </button>
        </li>
    );
}

export default function CartDrawer({ open, onClose }) {
    const items = useSelector(selectItems);
    const total = useSelector(selectTotal);
    const pieces = useSelector(selectPieces);

    return (
        <Sheet open={open} onClose={onClose} side="right" label="Coșul tău" className="sd-cart">
            <div className="sd-cart__inner">
                <div className="sd-cart__head">
                    <h2>Coșul tău</h2>
                    <button type="button" className="sd-iconbtn" aria-label="Închide coșul" onClick={onClose}><IconClose /></button>
                </div>

                {items.length === 0 ? (
                    <div className="sd-cart__empty">
                        <img src={img('banana-top-vertical')} alt="" width="120" height="180" loading="lazy" />
                        <h3>Coșul este gol</h3>
                        <p>Alege o banană din meniu sau compune una cu ciocolata și bomboanele tale.</p>
                        <div className="sd-cart__empty-actions">
                            <Link to="/meniu" className="btn" onClick={onClose}>Vezi meniul</Link>
                            <Link to="/compune" className="btn btn--ghost" onClick={onClose}>Compune-ți banana</Link>
                        </div>
                    </div>
                ) : (
                    <>
                        <ul className="sd-cart__lines">
                            {items.map(item => <Line key={item.id} item={item} />)}
                        </ul>
                        <div className="sd-cart__foot">
                            <dl className="sd-cart__sum">
                                <div><dt>Bucăți</dt><dd>{pieces}</dd></div>
                                <div className="sd-cart__total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
                            </dl>
                            <Link to="/comanda" className="btn btn--lg btn--block" onClick={onClose}>
                                Finalizează comanda <IconArrow />
                            </Link>
                            <button type="button" className="sd-cart__continue" onClick={onClose}>Continuă cumpărăturile</button>
                        </div>
                    </>
                )}
            </div>
        </Sheet>
    );
}
