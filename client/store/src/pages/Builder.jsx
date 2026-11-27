import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MENU, SHAPES, TOPPINGS, CANDIES, SAUCES, describe } from '../domain/menu';
import { addItem, updateItem, selectItems } from '../store/cartSlice';
import { openCart } from '../components/cartUi';
import { img } from '../assets';
import Step from '../components/builder/Step';
import ChoiceCard from '../components/builder/ChoiceCard';
import Summary from '../components/builder/Summary';
import { DEFAULT_RECIPE, recipeFromQuery, recipeFromLine, toItem, priceBreakdown, overLimit } from '../components/builder/helpers';
import './builder.css';

const SHAPE_ICON = { full: 'full-logo', half: 'half-logo', slice: 'slice-logo' };
const MISSING = 'Produsul pe care voiai să-l modifici nu mai este în coș. Compune unul nou.';

// where the form starts: a cart line being edited, a link from the menu, or an empty recipe
function startingPoint(search, items) {
    const editId = new URLSearchParams(search).get('edit');
    const line = editId && items.find(i => i.id === editId);
    if (line) return { recipe: recipeFromLine(line), editId: line.id, missing: false };
    return { recipe: recipeFromQuery(search), editId: null, missing: Boolean(editId) };
}

export default function Builder() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { search } = useLocation();
    const items = useSelector(selectItems);
    const itemsRef = useRef(items);
    itemsRef.current = items;

    const [start] = useState(() => startingPoint(search, items));
    const [recipe, setRecipe] = useState(start.recipe);
    const [editId, setEditId] = useState(start.editId);
    const [error, setError] = useState(null);     // { field: 'topping' | 'limit', message }
    const [status, setStatus] = useState(start.missing ? MISSING : '');
    const [barVisible, setBarVisible] = useState(false);

    const toppingStep = useRef(null);
    const firstStep = useRef(null);
    const summaryRef = useRef(null);
    const firstRun = useRef(true);

    useEffect(() => { document.title = 'Compune-ți banana | SweetDips'; }, []);

    // a new link (from the menu or the cart) fills the form again
    useEffect(() => {
        if (firstRun.current) { firstRun.current = false; return; }
        const next = startingPoint(search, itemsRef.current);
        setRecipe(next.recipe);
        setEditId(next.editId);
        setError(null);
        setStatus(next.missing ? MISSING : '');
    }, [search]);

    // on phones the summary is far below the steps: a bar with the total follows the customer until the summary is on screen
    useEffect(() => {
        const node = summaryRef.current;
        if (!node || typeof IntersectionObserver === 'undefined') return undefined;
        const observer = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting), { rootMargin: '0px 0px -80px 0px' });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const change = (field) => (value) => { setRecipe(r => ({ ...r, [field]: value })); setError(null); setStatus(''); };
    const setQty = (qty) => { setRecipe(r => ({ ...r, qty: Math.min(30, Math.max(1, qty)) })); setError(null); setStatus(''); };

    const breakdown = priceBreakdown(recipe);

    // returns true when the recipe is fine to add, otherwise shows what is wrong
    function check() {
        if (!recipe.topping) {
            setError({ field: 'topping', message: 'Alege ciocolata, neagră sau albă. Fără ea nu putem pregăti banana.' });
            const target = toppingStep.current;
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const input = target.querySelector('input');
                if (input) input.focus({ preventScroll: true });
            }
            return false;
        }
        const over = overLimit(itemsRef.current, recipe, editId);
        if (over) {
            setError({ field: 'limit', message: `O comandă are cel mult ${over.max} de bucăți, iar cu această banană ai ajunge la ${over.total}. Scade cantitatea sau scoate ceva din coș.` });
            return false;
        }
        setError(null);
        return true;
    }

    function handleAdd() {
        if (!check()) return;
        if (editId) {
            dispatch(updateItem({ id: editId, changes: toItem(recipe) }));
            setEditId(null);
            setStatus('Modificările au fost salvate în coș.');
            navigate('/compune', { replace: true });
        } else {
            dispatch(addItem(toItem(recipe)));
            setStatus(`Am adăugat în coș: ${describe(toItem(recipe))}.`);
        }
        openCart();
    }

    // add it, then start again from an empty recipe without moving the page
    function handleAddAnother() {
        if (!check()) return;
        dispatch(addItem(toItem(recipe)));
        setStatus(`Am adăugat în coș: ${describe(toItem(recipe))}. Poți compune încă una.`);
        setRecipe(DEFAULT_RECIPE);
        if (firstStep.current) firstStep.current.focus({ preventScroll: true });
    }

    const toppingError = error && error.field === 'topping' ? error.message : '';
    const otherError = error && error.field !== 'topping' ? error.message : '';

    return (
        <div className="builder">
            <header className="builder__intro container">
                <div className="builder__intro-text">
                    <p className="eyebrow">Compune-ți banana</p>
                    <h1>Alegi tu fiecare strat</h1>
                    <p className="builder__lead">
                        Pornești de la o banană înghețată pe băț. Alegi forma, ciocolata, bomboanele și sosul, iar noi
                        o scufundăm, o decorăm și o pregătim pentru tine.
                    </p>
                    <ul className="builder__facts">
                        <li><strong>{SHAPES.length}</strong> forme</li>
                        <li><strong>{TOPPINGS.length}</strong> ciocolate</li>
                        <li><strong>{CANDIES.length}</strong> bomboane</li>
                        <li><strong>{SAUCES.length}</strong> sosuri</li>
                    </ul>
                    <p className="builder__alt">Preferi o rețetă gata făcută? <Link to="/meniu">Vezi meniul</Link></p>
                </div>
                <img className="builder__intro-photo" src={img('create-custom-banana')} alt="Banane în ciocolată, pregătite pe o tavă cu bomboane și nuci" width="600" height="480" fetchpriority="high" />
            </header>

            <div className="builder__layout container">
                <div className="builder__steps">
                    <Step number="1" title="Forma" errorId="err-shape" innerRef={firstStep}
                        hint="Întreagă este o banană pe băț. Jumătățile vin câte 3 într-un pachet, feliile câte 5.">
                        <div className="options options--shape">
                            {SHAPES.map(id => (
                                <ChoiceCard key={id} variant="shape" name="shape" value={id}
                                    checked={recipe.shape === id} onChange={change('shape')}
                                    title={MENU.shapes[id].label} detail={MENU.shapes[id].pieceLabel}
                                    media={<img className="shape-icon" src={img(SHAPE_ICON[id])} alt="" width="44" height="44" />} />
                            ))}
                        </div>
                    </Step>

                    <Step number="2" title="Ciocolata" errorId="err-topping" error={toppingError} innerRef={toppingStep}
                        hint="Banana se scufundă în ciocolată topită, care se întărește imediat pe ea.">
                        <div className="options options--toppings">
                            {TOPPINGS.map(id => (
                                <ChoiceCard key={id} variant="photo" name="topping" value={id}
                                    checked={recipe.topping === id} onChange={change('topping')}
                                    title={MENU.toppings[id].label} detail="pe bucată" price={`${MENU.toppings[id].price} lei`}
                                    describedBy={toppingError ? 'err-topping' : undefined}
                                    media={<img src={img(MENU.toppings[id].image)} alt="" width="320" height="240" loading="lazy" />} />
                            ))}
                        </div>
                    </Step>

                    <Step number="3" title="Bomboane" errorId="err-candy"
                        hint="Se presară peste ciocolata încă moale. Alegi una sau o sari.">
                        <div className="options options--candies">
                            <ChoiceCard variant="photo" name="candy" value="" checked={recipe.candy === ''} onChange={change('candy')}
                                title="Fără bomboane" detail="doar ciocolată" price="0 lei"
                                media={<span className="choice__none"><svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M13 35 35 13" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></span>} />
                            {CANDIES.map(id => (
                                <ChoiceCard key={id} variant="photo" name="candy" value={id}
                                    checked={recipe.candy === id} onChange={change('candy')}
                                    title={MENU.candies[id].label} detail="pe bucată" price={`+${MENU.candies[id].price} lei`}
                                    media={<img src={img(MENU.candies[id].image)} alt="" width="320" height="240" loading="lazy" />} />
                            ))}
                        </div>
                    </Step>

                    <Step number="4" title="Sos" errorId="err-sauce"
                        hint="O dungă de sos peste toată banana. Opțional.">
                        <div className="options options--chips">
                            <ChoiceCard variant="chip" name="sauce" value="" checked={recipe.sauce === ''} onChange={change('sauce')}
                                title="Fără sos" price="0 lei"
                                media={<span className="swatch swatch--none" />} />
                            {SAUCES.map(id => (
                                <ChoiceCard key={id} variant="chip" name="sauce" value={id}
                                    checked={recipe.sauce === id} onChange={change('sauce')}
                                    title={MENU.sauces[id].label} price={`+${MENU.sauces[id].price} lei`}
                                    media={<span className="swatch" style={{ background: MENU.sauces[id].swatch }} />} />
                            ))}
                        </div>
                    </Step>
                </div>

                <aside className="builder__aside">
                    <Summary recipe={recipe} onQty={setQty} onAdd={handleAdd} onAddAnother={handleAddAnother}
                        editing={Boolean(editId)} status={status} error={otherError} errorId="err-limit" hintId="summary-hint"
                        innerRef={summaryRef} />
                </aside>
            </div>

            <div className="builder__bar" data-visible={barVisible} aria-hidden={!barVisible} inert={barVisible ? undefined : ''}>
                <p className="builder__bar-total" aria-hidden="true">
                    <span>Total</span>
                    <strong>{breakdown ? `${breakdown.total} lei` : '—'}</strong>
                </p>
                <button type="button" className="btn btn--banana" onClick={handleAdd}>
                    {editId ? 'Salvează modificările' : 'Adaugă în coș'}
                </button>
            </div>
        </div>
    );
}
