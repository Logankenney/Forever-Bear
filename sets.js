"use strict";
// The eight activity sets, for the bear maker and the details page. Each has a man's and a woman's version, and either one is for anyone.
// Prices are planned. A set can be ordered after one has been sewn
window.Sets = {
  // id: name, the bear it is drawn on, the places it takes, the version shown first, planned prices, how each version looks, what is in it
  golf: {name: "Golf set", bear: "long-legged-bear", takes: "head body collar hand", first: "man", price: {man: 279, woman: 295}, look: {man: "Green argyle vest and a tweed flat cap", woman: "Pink and blue argyle vest and a sun hat"}, has: "Vest, polo collar and sleeves, hat, a club for the paw, and a golf bag with three more"},
  fishing: {name: "Fishing set", bear: "sitting-bear", takes: "head body hand", first: "man", price: {man: 229, woman: 229}, look: {man: "Khaki with camo trim", woman: "Khaki with flowered trim and a felt flower"}, has: "Pocket vest, bucket hat, rod and reel, and a trout", shirt: true},
  hunting: {name: "Hunting set", bear: "round-hugger", takes: "head neck body hand", first: "man", price: {man: 249, woman: 249}, look: {man: "Camo vest and cap", woman: "Camo vest and cap with rose trim"}, has: "Vest, cap, binoculars and a mallard decoy", shirt: true, gun: true},
  knitting: {name: "Knitting set", bear: "sitting-bear", takes: "eyes body hand", first: "woman", price: {man: 205, woman: 159}, look: {man: "Cardigan, square glasses and navy yarn", woman: "Pink shawl, round glasses and red yarn"}, has: "Shawl or cardigan, glasses, needles with the knitting still on them, and a ball of yarn"},
  gardening: {name: "Gardening set", bear: "long-legged-bear", takes: "head body hand", first: "woman", price: {man: 219, woman: 219}, look: {man: "Carrots in the pocket and a teal watering can", woman: "Flowers in the pocket and a rose watering can"}, has: "Apron, sun hat, watering can, trowel, and three flowers or carrots"},
  baking: {name: "Cooking and baking set", bear: "round-hugger", takes: "head body hand", first: "woman", price: {man: 139, woman: 139}, look: {man: "Plain denim apron", woman: "Striped apron"}, has: "Apron, baker hat, rolling pin and wooden spoon"},
  woodworking: {name: "Woodworking set", bear: "long-legged-bear", takes: "head body hand", first: "man", price: {man: 199, woman: 199}, look: {man: "Leather apron and a denim flat cap", woman: "Denim apron and a flowered cap"}, has: "Shop apron, cap, hammer, handsaw, and a pencil, ruler and tape"},
  music: {name: "Music set", bear: "sitting-bear", takes: "head neck hand", first: "man", price: {man: 185, woman: 185}, look: {man: "Fedora, red bandana and an orange guitar", woman: "Sun hat with a felt flower, flowered bandana and a white guitar"}, has: "Guitar with its strap, hat and bandana"},
};
// what can go with a set: name, planned price
window.Sets.more = {gun: ["Soft gun", 39, "Stuffed felt, no trigger or moving parts, carried upright"], shirt: ["Shirt front under the vest", 35, "From one of their shirts"]};
Object.defineProperty(window.Sets, "more", {enumerable: false});
